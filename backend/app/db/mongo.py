from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import settings


class Mongo:
    client: AsyncIOMotorClient | None = None

    @classmethod
    def connect(cls) -> None:
        if cls.client is None:
            cls.client = AsyncIOMotorClient(settings.mongodb_uri)

    @classmethod
    def close(cls) -> None:
        if cls.client is not None:
            cls.client.close()
            cls.client = None

    @classmethod
    def db(cls):
        if cls.client is None:
            raise RuntimeError("Mongo client not initialized")
        return cls.client[settings.mongodb_db]


def get_db():
    return Mongo.db()

