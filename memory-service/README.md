# Beevr Memory Service

Self-hosted Mem0 service for Beevr workspace and agent memory.

## Runtime

The service exposes a small FastAPI surface:

- `GET /health`
- `POST /memories`
- `POST /memories/search`
- `DELETE /memories/{memory_id}`

Requests are protected with `X-API-Key` when `MEMORY_SERVICE_API_KEY` or `ADMIN_API_KEY` is set.

## Required environment

- `MINIMAX_API_KEY`
- `MEMORY_SERVICE_API_KEY`
- `QDRANT_URL` or `QDRANT_HOST` / `QDRANT_PORT`

Optional:

- `MINIMAX_BASE_URL`
- `MINIMAX_MODEL`
- `MINIMAX_EMBED_MODEL`
- `QDRANT_API_KEY`
- `MEM0_COLLECTION`

## Railway

Deploy this folder as a separate Railway service using the Dockerfile.
Then set the Beevr app env vars:

- `MEMORY_SERVICE_URL=https://<memory-service>.up.railway.app`
- `MEMORY_SERVICE_API_KEY=<same key as memory service>`
