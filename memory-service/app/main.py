import os
from functools import lru_cache
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException
from pydantic import BaseModel, Field

try:
    from mem0 import Memory
except Exception:  # pragma: no cover - handled at runtime for clearer deploy errors
    Memory = None  # type: ignore[assignment]


app = FastAPI(title="Beevr Memory Service", version="0.1.0")


class MemoryAddRequest(BaseModel):
    content: str = Field(min_length=1)
    user_id: str = Field(min_length=1)
    agent_id: str | None = None
    run_id: str | None = None
    metadata: dict[str, Any] = Field(default_factory=dict)


class MemorySearchRequest(BaseModel):
    query: str = Field(min_length=1)
    user_id: str = Field(min_length=1)
    agent_id: str | None = None
    run_id: str | None = None
    limit: int = Field(default=8, ge=1, le=25)


def require_api_key(x_api_key: str | None = Header(default=None)) -> None:
    expected = os.getenv("MEMORY_SERVICE_API_KEY") or os.getenv("ADMIN_API_KEY")
    if expected and x_api_key != expected:
        raise HTTPException(status_code=401, detail="Invalid API key")


def _provider_config() -> dict[str, Any]:
    minimax_key = os.getenv("MINIMAX_API_KEY") or os.getenv("OPENAI_API_KEY")
    if not minimax_key:
        raise RuntimeError("MINIMAX_API_KEY is required for Mem0 LLM and embedding calls")

    base_url = os.getenv("MINIMAX_BASE_URL", "https://api.minimax.io/v1")
    model = os.getenv("MINIMAX_MODEL", "MiniMax-Text-01")
    embed_model = os.getenv("MINIMAX_EMBED_MODEL", "embo-01")

    os.environ.setdefault("OPENAI_API_KEY", minimax_key)
    os.environ.setdefault("OPENAI_BASE_URL", base_url)

    vector_config: dict[str, Any]
    qdrant_url = os.getenv("QDRANT_URL")
    if qdrant_url:
        vector_config = {"url": qdrant_url}
    else:
        vector_config = {
            "host": os.getenv("QDRANT_HOST", "localhost"),
            "port": int(os.getenv("QDRANT_PORT", "6333")),
        }
    if os.getenv("QDRANT_API_KEY"):
        vector_config["api_key"] = os.getenv("QDRANT_API_KEY")
    vector_config["collection_name"] = os.getenv("MEM0_COLLECTION", "beevr_memories")

    return {
        "vector_store": {
            "provider": "qdrant",
            "config": vector_config,
        },
        "llm": {
            "provider": "openai",
            "config": {
                "api_key": minimax_key,
                "model": model,
                "temperature": 0.1,
                "openai_base_url": base_url,
            },
        },
        "embedder": {
            "provider": "openai",
            "config": {
                "api_key": minimax_key,
                "model": embed_model,
                "openai_base_url": base_url,
            },
        },
    }


@lru_cache(maxsize=1)
def get_memory() -> Any:
    if Memory is None:
        raise RuntimeError("mem0ai is not installed")
    return Memory.from_config(_provider_config())


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "beevr-memory"}


@app.post("/memories", dependencies=[Depends(require_api_key)])
def add_memory(request: MemoryAddRequest) -> dict[str, Any]:
    metadata = {
        **request.metadata,
        "agent_id": request.agent_id,
        "run_id": request.run_id,
    }
    result = get_memory().add(request.content, user_id=request.user_id, metadata=metadata)
    return {"memory": result}


@app.post("/memories/search", dependencies=[Depends(require_api_key)])
def search_memories(request: MemorySearchRequest) -> dict[str, Any]:
    filters: dict[str, Any] = {"user_id": request.user_id}
    if request.agent_id:
        filters["agent_id"] = request.agent_id
    if request.run_id:
        filters["run_id"] = request.run_id

    result = get_memory().search(
        request.query,
        user_id=request.user_id,
        filters=filters,
        limit=request.limit,
    )
    return {"memories": result}


@app.delete("/memories/{memory_id}", dependencies=[Depends(require_api_key)])
def delete_memory(memory_id: str) -> dict[str, Any]:
    result = get_memory().delete(memory_id)
    return {"deleted": result}
