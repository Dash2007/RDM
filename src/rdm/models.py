from datetime import datetime
from pydantic import BaseModel, Field, HttpUrl


class LeaderConfig(BaseModel):
    name: str
    profile_url: HttpUrl


class DistrictConfig(BaseModel):
    district_name: str
    news_sources: list[HttpUrl] = Field(default_factory=list)
    leaders: list[LeaderConfig] = Field(default_factory=list)


class NewsItem(BaseModel):
    district_name: str
    title: str
    url: HttpUrl
    published_at: datetime | None = None
    summary: str
    initiative_signals: list[str] = Field(default_factory=list)


class LeaderBioSummary(BaseModel):
    district_name: str
    leader_name: str
    profile_url: HttpUrl
    has_work_bio: bool
    has_personal_interests: bool
    work_snippets: list[str] = Field(default_factory=list)
    interest_snippets: list[str] = Field(default_factory=list)


class DailyDigest(BaseModel):
    generated_at: datetime
    news: list[NewsItem] = Field(default_factory=list)
    leader_bios: list[LeaderBioSummary] = Field(default_factory=list)
