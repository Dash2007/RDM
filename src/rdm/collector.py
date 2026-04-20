from __future__ import annotations

from datetime import datetime
from email.utils import parsedate_to_datetime

import feedparser
import requests

from .analysis import classify_bio_sections, extract_paragraphs, find_initiative_signals
from .models import DailyDigest, DistrictConfig, LeaderBioSummary, NewsItem


USER_AGENT = "RDM-District-Monitor/1.0"


def _parse_feed_datetime(raw_value: str | None) -> datetime | None:
    if not raw_value:
        return None
    try:
        return parsedate_to_datetime(raw_value)
    except (TypeError, ValueError):
        return None


def collect_news(config: DistrictConfig, max_items_per_feed: int = 20) -> list[NewsItem]:
    collected: list[NewsItem] = []

    for source_url in config.news_sources:
        feed = feedparser.parse(str(source_url), request_headers={"User-Agent": USER_AGENT})
        for entry in feed.entries[:max_items_per_feed]:
            title = entry.get("title", "Untitled")
            summary = entry.get("summary", "")
            combined_text = f"{title} {summary}"
            signals = find_initiative_signals(combined_text)

            collected.append(
                NewsItem(
                    district_name=config.district_name,
                    title=title,
                    url=entry.get("link", str(source_url)),
                    published_at=_parse_feed_datetime(entry.get("published")),
                    summary=summary,
                    initiative_signals=signals,
                )
            )

    return collected


def collect_leader_bios(config: DistrictConfig, timeout: int = 15) -> list[LeaderBioSummary]:
    leaders: list[LeaderBioSummary] = []
    session = requests.Session()
    session.headers.update({"User-Agent": USER_AGENT})

    for leader in config.leaders:
        try:
            response = session.get(str(leader.profile_url), timeout=timeout)
            response.raise_for_status()
            paragraphs = extract_paragraphs(response.text)
            work_sections, interest_sections = classify_bio_sections(paragraphs)
            leaders.append(
                LeaderBioSummary(
                    district_name=config.district_name,
                    leader_name=leader.name,
                    profile_url=leader.profile_url,
                    has_work_bio=bool(work_sections),
                    has_personal_interests=bool(interest_sections),
                    work_snippets=work_sections,
                    interest_snippets=interest_sections,
                )
            )
        except requests.RequestException:
            leaders.append(
                LeaderBioSummary(
                    district_name=config.district_name,
                    leader_name=leader.name,
                    profile_url=leader.profile_url,
                    has_work_bio=False,
                    has_personal_interests=False,
                    work_snippets=[],
                    interest_snippets=[],
                )
            )

    return leaders


def build_daily_digest(districts: list[DistrictConfig]) -> DailyDigest:
    all_news: list[NewsItem] = []
    all_leaders: list[LeaderBioSummary] = []

    for district in districts:
        all_news.extend(collect_news(district))
        all_leaders.extend(collect_leader_bios(district))

    all_news.sort(key=lambda item: item.published_at or datetime.min, reverse=True)

    return DailyDigest(generated_at=datetime.utcnow(), news=all_news, leader_bios=all_leaders)
