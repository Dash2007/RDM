from fastapi import FastAPI
from pydantic import BaseModel, Field

from rdm.collector import build_daily_digest
from rdm.models import DailyDigest, DistrictConfig

app = FastAPI(title="District Radar Monitor", version="0.1.0")


class DigestRequest(BaseModel):
    districts: list[DistrictConfig] = Field(default_factory=list)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/digest", response_model=DailyDigest)
def generate_digest(payload: DigestRequest) -> DailyDigest:
    return build_daily_digest(payload.districts)


@app.post("/leaders/with-bios")
def leaders_with_bios(payload: DigestRequest) -> list[dict[str, str | bool]]:
    digest = build_daily_digest(payload.districts)
    return [
        {
            "district_name": item.district_name,
            "leader_name": item.leader_name,
            "profile_url": str(item.profile_url),
            "has_work_bio": item.has_work_bio,
            "has_personal_interests": item.has_personal_interests,
        }
        for item in digest.leader_bios
        if item.has_work_bio and item.has_personal_interests
    ]
