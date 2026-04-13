from fastapi import APIRouter, Depends, HTTPException, status
from pymongo.errors import DuplicateKeyError

from app.core.config import settings
from app.core.security import create_access_token, hash_password, verify_password_complexity
from app.db.mongo import get_db
from app.db.utils import str_id
from app.schemas.auth import (
    ForgotPasswordIn,
    LoginIn,
    RegisterIn,
    ResetPasswordIn,
    TokenOut,
    VerifyOtpIn,
)
from app.services.otp_service import generate_otp, hash_otp, otp_expiry
from app.services.user_service import (
    create_user,
    get_user_by_contact,
    get_user_by_identifier,
    normalize_mobile,
    verify_login_password,
)

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
async def register(payload: RegisterIn, db=Depends(get_db)):
    if not payload.email and not payload.mobile:
        raise HTTPException(status_code=400, detail="Email or mobile is required.")

    try:
        verify_password_complexity(payload.password)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    existing = await get_user_by_contact(db, payload.email, payload.mobile)
    if existing and existing.get("is_verified"):
        raise HTTPException(status_code=409, detail="Email/mobile already registered.")

    user = None
    if existing and not existing.get("is_verified"):
        # Allow re-register for unverified accounts: update password/name and re-issue OTP.
        await db.users.update_one(
            {"_id": existing["_id"]},
            {
                "$set": {
                    "password_hash": hash_password(payload.password),
                    "name": payload.name if payload.name is not None else existing.get("name"),
                }
            },
        )
        user = await get_user_by_contact(db, payload.email, payload.mobile)
    else:
        try:
            user = await create_user(
                db,
                email=str(payload.email) if payload.email else None,
                mobile=payload.mobile,
                password=payload.password,
                name=payload.name,
            )
        except DuplicateKeyError:
            raise HTTPException(status_code=409, detail="Email/mobile already registered.")

    otp = generate_otp()
    otp_doc = {
        "email": str(payload.email).lower() if payload.email else None,
        "mobile": normalize_mobile(payload.mobile) if payload.mobile else None,
        "purpose": "verify_account",
        "otp_hash": hash_otp(otp),
        "expires_at": otp_expiry(),
        "created_at": user["created_at"],
    }
    # clear any previous unexpired OTPs for this contact/purpose
    await db.otps.delete_many(
        {
            "purpose": "verify_account",
            "email": otp_doc["email"],
            "mobile": otp_doc["mobile"],
        }
    )
    await db.otps.insert_one(otp_doc)

    response = {"message": "OTP sent. Verify OTP to activate account."}
    if settings.environment == "dev":
        # Demo-only: helps testing without real email/SMS integration.
        response["dev_otp"] = otp
    return response


@router.post("/resend-otp")
async def resend_otp(payload: VerifyOtpIn, db=Depends(get_db)):
    # Reuse VerifyOtpIn shape (email/mobile/purpose); ignore otp field on input.
    if not payload.email and not payload.mobile:
        raise HTTPException(status_code=400, detail="Email or mobile is required.")

    user = await get_user_by_contact(db, payload.email, payload.mobile)
    if not user:
        # avoid enumeration
        return {"message": "If the account exists, an OTP has been sent."}
    if user.get("is_verified"):
        return {"message": "Account already verified. Please login."}

    otp = generate_otp()
    otp_doc = {
        "email": str(payload.email).lower() if payload.email else None,
        "mobile": normalize_mobile(payload.mobile) if payload.mobile else None,
        "purpose": "verify_account",
        "otp_hash": hash_otp(otp),
        "expires_at": otp_expiry(),
        "created_at": user["created_at"],
    }
    await db.otps.delete_many(
        {"purpose": "verify_account", "email": otp_doc["email"], "mobile": otp_doc["mobile"]}
    )
    await db.otps.insert_one(otp_doc)

    response = {"message": "If the account exists, an OTP has been sent."}
    if settings.environment == "dev":
        response["dev_otp"] = otp
    return response


@router.post("/verify-otp")
async def verify_otp(payload: VerifyOtpIn, db=Depends(get_db)):
    if not payload.email and not payload.mobile:
        raise HTTPException(status_code=400, detail="Email or mobile is required.")

    q = {
        "purpose": payload.purpose,
        "email": payload.email.lower() if payload.email else None,
        "mobile": normalize_mobile(payload.mobile) if payload.mobile else None,
    }
    otp_doc = await db.otps.find_one(q)
    if not otp_doc:
        raise HTTPException(status_code=400, detail="OTP not found or expired.")

    if otp_doc["otp_hash"] != hash_otp(payload.otp):
        raise HTTPException(status_code=400, detail="Invalid OTP.")

    user = await get_user_by_contact(db, payload.email, payload.mobile)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")

    await db.users.update_one({"_id": user["_id"]}, {"$set": {"is_verified": True}})
    await db.otps.delete_many(q)
    return {"message": "Account verified. You can now login."}


@router.post("/login", response_model=TokenOut)
async def login(payload: LoginIn, db=Depends(get_db)):
    user = await get_user_by_identifier(db, payload.identifier)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials.")

    ok = await verify_login_password(
        db, user=user, identifier=payload.identifier.strip(), password=payload.password
    )
    if not ok:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials or account locked.",
        )

    if not user.get("is_verified"):
        raise HTTPException(status_code=403, detail="Account not verified.")

    token = create_access_token(str(user["_id"]), extra_claims={"role": user.get("role", "user")})
    return TokenOut(access_token=token)


@router.post("/forgot-password")
async def forgot_password(payload: ForgotPasswordIn, db=Depends(get_db)):
    user = await get_user_by_identifier(db, payload.identifier)
    # Avoid user enumeration; always return success message.
    if not user:
        return {"message": "If the account exists, an OTP has been sent."}

    otp = generate_otp()
    otp_doc = {
        "email": user.get("email"),
        "mobile": user.get("mobile"),
        "purpose": "reset_password",
        "otp_hash": hash_otp(otp),
        "expires_at": otp_expiry(),
        "created_at": user["created_at"],
    }
    await db.otps.insert_one(otp_doc)
    response = {"message": "If the account exists, an OTP has been sent."}
    if settings.environment == "dev":
        response["dev_otp"] = otp
    return response


@router.post("/reset-password")
async def reset_password(payload: ResetPasswordIn, db=Depends(get_db)):
    try:
        verify_password_complexity(payload.new_password)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    user = await get_user_by_identifier(db, payload.identifier)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid OTP or identifier.")

    q = {
        "purpose": "reset_password",
        "email": user.get("email"),
        "mobile": user.get("mobile"),
    }
    otp_doc = await db.otps.find_one(q)
    if not otp_doc or otp_doc["otp_hash"] != hash_otp(payload.otp):
        raise HTTPException(status_code=400, detail="Invalid OTP or identifier.")

    await db.users.update_one(
        {"_id": user["_id"]}, {"$set": {"password_hash": hash_password(payload.new_password)}}
    )
    await db.otps.delete_many(q)
    return {"message": "Password reset successful. Please login."}

