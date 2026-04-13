from bson import ObjectId


def oid(id_str: str) -> ObjectId:
    return ObjectId(id_str)


def str_id(doc: dict) -> dict:
    if doc is None:
        return doc
    if "_id" in doc and isinstance(doc["_id"], ObjectId):
        doc["_id"] = str(doc["_id"])
    return doc

