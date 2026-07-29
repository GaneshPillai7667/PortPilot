from pydantic import BaseModel


class ActionResult(BaseModel):
    success: bool
    message: str
    pid: int | None = None
