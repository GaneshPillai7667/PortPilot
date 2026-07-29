import time
import uuid
from collections import deque

from app.schemas.system import RecentAction

_RECENT: deque[RecentAction] = deque(maxlen=20)


def record(action: str, target: str, success: bool, message: str) -> RecentAction:
    entry = RecentAction(
        id=str(uuid.uuid4()),
        action=action,
        target=target,
        success=success,
        message=message,
        timestamp=time.time(),
    )
    _RECENT.appendleft(entry)
    return entry


def recent(limit: int = 20) -> list[RecentAction]:
    return list(_RECENT)[:limit]


def for_target(target: str) -> list[RecentAction]:
    return [a for a in _RECENT if a.target == target]
