from typing import List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.network_analysis import (
    analyze_network,
    MAX_CONNECTIONS,
    MAX_NAME_LENGTH,
)

router = APIRouter(
    prefix="/api/v1/network",
    tags=["Network Analysis"]
)


class Connection(BaseModel):
    source: str
    target: str


class NetworkRequest(BaseModel):
    connections: List[Connection]


@router.post("/analyze")
def analyze(data: NetworkRequest):

    if not data.connections:
        raise HTTPException(status_code=400, detail="Add at least one connection.")

    if len(data.connections) > MAX_CONNECTIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Too many connections. Maximum is {MAX_CONNECTIONS}."
        )

    pairs = []

    for item in data.connections:
        source, target = item.source.strip(), item.target.strip()

        if not source or not target:
            raise HTTPException(
                status_code=400,
                detail="Every connection needs a source and a target."
            )

        if len(source) > MAX_NAME_LENGTH or len(target) > MAX_NAME_LENGTH:
            raise HTTPException(
                status_code=400,
                detail=f"Account names must be {MAX_NAME_LENGTH} characters or fewer."
            )

        pairs.append((source, target))

    try:
        return analyze_network(pairs)

    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))