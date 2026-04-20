import re
from bs4 import BeautifulSoup

INITIATIVE_KEYWORDS = {
    "launch",
    "initiative",
    "program",
    "pilot",
    "expansion",
    "grant",
    "funding",
    "partnership",
    "strategic plan",
    "improvement",
    "modernization",
}

WORK_KEYWORDS = {
    "superintendent",
    "served",
    "experience",
    "education",
    "career",
    "worked",
    "leadership",
    "district",
    "principal",
}

INTEREST_KEYWORDS = {
    "family",
    "hobbies",
    "loves",
    "enjoys",
    "outside of work",
    "free time",
    "interests",
    "volunteer",
    "community",
    "travel",
    "music",
}


def _normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def find_initiative_signals(text: str) -> list[str]:
    normalized = _normalize_text(text)
    return [keyword for keyword in INITIATIVE_KEYWORDS if keyword in normalized]


def extract_paragraphs(html: str) -> list[str]:
    soup = BeautifulSoup(html, "html.parser")
    paragraphs = []
    for element in soup.select("p, li"):
        text = element.get_text(" ", strip=True)
        if len(text) > 40:
            paragraphs.append(text)
    return paragraphs


def classify_bio_sections(paragraphs: list[str]) -> tuple[list[str], list[str]]:
    work_matches: list[str] = []
    interest_matches: list[str] = []

    for paragraph in paragraphs:
        normalized = _normalize_text(paragraph)
        if any(keyword in normalized for keyword in WORK_KEYWORDS):
            work_matches.append(paragraph)
        if any(keyword in normalized for keyword in INTEREST_KEYWORDS):
            interest_matches.append(paragraph)

    return work_matches[:5], interest_matches[:5]
