from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.db.mongo import Mongo
from app.routers import auth, bookings, travel, users
from app.services.user_service import ensure_indexes


app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _startup():
    Mongo.connect()
    await ensure_indexes(Mongo.db())


@app.on_event("shutdown")
async def _shutdown():
    Mongo.close()


@app.get("/health")
async def health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(travel.router)
app.include_router(bookings.router)

