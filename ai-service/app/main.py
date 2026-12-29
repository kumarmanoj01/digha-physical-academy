
import json
import re
from functools import lru_cache
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# ==================================================
# CONFIGURATION
# ==================================================

BASE_DIR = Path(__file__).resolve().parents[1]
KNOWLEDGE_FILE = BASE_DIR / "knowledge_base" / "dpa_knowledge.jsonl"

ACADEMY_NAME = "Digha Physical Academy"
CONTACT_NUMBER = "7061370400"

ACADEMY_ADDRESS = (
    "C/O Vivek Kumar, Makhdumpur Gate, Gate No. 88, "
    "Near Marine Drive, Digha, Patna, Bihar 800011, India."
)

APP_VERSION = "0.7.0"


app = FastAPI(
    title="DPA AI Service",
    description="Digha Physical Academy knowledge assistant",
    version=APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


# ==================================================
# REQUEST MODELS
# ==================================================

class SearchRequest(BaseModel):
    query: str = Field(min_length=2, max_length=500)
    limit: int = Field(default=5, ge=1, le=10)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    language: str = Field(default="en", pattern="^(hi|en)$")


# ==================================================
# KNOWLEDGE BASE
# ==================================================

@lru_cache(maxsize=1)
def load_knowledge():

    if not KNOWLEDGE_FILE.exists():
        raise FileNotFoundError(
            f"Knowledge file not found: {KNOWLEDGE_FILE}"
        )

    records = []

    with KNOWLEDGE_FILE.open("r", encoding="utf-8") as file:

        for line_number, line in enumerate(file, start=1):

            if not line.strip():
                continue

            try:
                item = json.loads(line)

            except json.JSONDecodeError as exc:
                raise ValueError(
                    f"Invalid JSON on line {line_number}"
                ) from exc

            if not isinstance(item, dict):
                raise ValueError(
                    f"Invalid knowledge record on line {line_number}"
                )

            if item.get("status") not in (
                "document_supported",
                "approved_safety_notice",
            ):
                continue

            required_fields = (
                "id",
                "title",
                "category",
                "content",
            )

            for field in required_fields:

                if not isinstance(item.get(field), str):
                    raise ValueError(
                        f"Invalid {field} on line {line_number}"
                    )

                if not item[field].strip():
                    raise ValueError(
                        f"Empty {field} on line {line_number}"
                    )

            sources = item.get("source", [])

            if not isinstance(sources, list):
                raise ValueError(
                    f"Invalid source field on line {line_number}"
                )

            records.append(item)

    return records


# ==================================================
# TEXT PROCESSING
# ==================================================

STOP_WORDS = {
    "what", "are", "is", "the", "a", "an",
    "does", "do", "of", "for", "in", "on",
    "to", "and", "me", "tell", "about",
    "please", "can", "you", "how", "many",
    "which", "by", "dpa", "give", "show",
    "explain", "i", "want", "know",
    "who", "where", "when", "why",
    "at", "from", "with", "my", "your",
    "their", "our", "was", "were",
    "could", "would", "should", "may",
    "this", "that", "these", "those",
    "am", "it", "be", "been",
    "kindly", "please", "me",
    "please",
}


def normalize_text(text: str) -> str:

    return re.sub(
        r"\s+",
        " ",
        text.lower().strip()
    )


def clean_query(text: str) -> str:

    return re.sub(
        r"^[\s.,!?;:]+|[\s.,!?;:]+$",
        "",
        normalize_text(text)
    ).strip()


def singularize_token(token: str) -> str:

    # Preserve words whose final 's' is not a plural.
    protected_endings = (
        "ss",
        "us",
        "is",
        "ness",
    )

    if token.endswith("ies") and len(token) > 4:
        return token[:-3] + "y"

    if token.endswith(
        ("ches", "shes", "xes", "zes", "sses")
    ) and len(token) > 4:
        return token[:-2]

    if (
        token.endswith("s")
        and len(token) > 3
        and not token.endswith(protected_endings)
    ):
        return token[:-1]

    return token


def tokenize(text: str) -> set[str]:

    tokens = re.findall(
        r"[\w]+",
        normalize_text(text),
        flags=re.UNICODE
    )

    normalized_tokens = set()

    for token in tokens:

        if len(token) <= 1:
            continue

        if token in STOP_WORDS:
            continue

        normalized_tokens.add(
            singularize_token(token)
        )

    return normalized_tokens


# ==================================================
# RESPONSE HELPER
# ==================================================

def conversation_result(
    answer: str,
    status: str = "conversation"
):

    return {
        "answer": answer,
        "results": [],
        "sources": [],
        "status": status,
    }


# ==================================================
# SAFETY RESPONSES
# ==================================================

RECRUITMENT_TERMS = (
    "height",
    "chest",
    "physical measurement",
    "physical measurements",
    "physical standard",
    "physical standards",
    "age limit",
    "recruitment standard",
    "recruitment standards",
    "selection standard",
    "selection standards",
    "pet",
    "pst",
    "ऊंचाई",
    "ऊँचाई",
    "कद",
    "सीना",
    "छाती",
    "उम्र सीमा",
    "आयु सीमा",
    "शारीरिक माप",
    "शारीरिक मानक",
    "पीईटी",
    "पीएसटी",
)

SELECTION_TERMS = (
    "guaranteed selection",
    "selection guarantee",
    "guarantee selection",
    "selection percentage",
    "100 percent selection",
    "100% selection",
    "guaranteed passing",
    "guaranteed job",
    "job guarantee",
    "selection guaranteed",
    "नौकरी की गारंटी",
    "चयन की गारंटी",
    "गारंटीड सिलेक्शन",
)


def contains_any(
    text: str,
    terms: tuple[str, ...]
) -> bool:

    for term in terms:

        if term in ("pet", "pst"):

            if re.search(
                rf"(?<!\w){term}(?!\w)",
                text
            ):
                return True

        elif term in text:
            return True

    return False


def safety_result(
    record_id: str,
    title: str,
    content: str,
    sources: list[str]
):

    return {
        "id": record_id,
        "title": title,
        "category": "important_notice",
        "content": content,
        "sources": sources,
        "score": 1.0,
    }


def get_safety_response(query: str):

    query_lower = normalize_text(query)

    # Recruitment safety takes priority.
    if contains_any(query_lower, RECRUITMENT_TERMS):

        record = next(
            (
                item for item in load_knowledge()
                if item.get("id") == "recruitment_disclaimer"
            ),
            None
        )

        if record:

            return safety_result(
                record["id"],
                record["title"],
                record["content"],
                record.get("source", [])
            )

        return safety_result(
            "recruitment_safety_notice",
            "Official recruitment standards notice",
            (
                "Academy documents do not establish current "
                "government recruitment eligibility, age limits, "
                "physical measurements or PET/PST standards. "
                "These requirements vary by recruitment notification. "
                "Please check the latest official notification."
            ),
            []
        )

    # Selection claims are handled separately.
    if contains_any(query_lower, SELECTION_TERMS):

        return safety_result(
            "selection_safety_notice",
            "Selection and result clarification",
            (
                "Digha Physical Academy provides physical training "
                "and preparation. Training does not guarantee "
                "government job selection, passing a physical test "
                "or any recruitment outcome. Selection depends on "
                "the applicable recruitment process and official "
                "requirements."
            ),
            ["dpa_catalog.pdf"]
        )

    return None


# ==================================================
# CONVERSATION HANDLING
# ==================================================

GREETING_TERMS = {
    "hi", "h", "hello", "hey", "helo",
    "good morning", "good afternoon",
    "good evening", "good night",
    "namaste", "namaskar",
    "नमस्ते", "नमस्कार", "हेलो", "हाय", "प्रणाम",
}

THANKS_TERMS = {
    "thanks", "thank you", "thankyou", "thnx",
    "धन्यवाद", "शुक्रिया", "बहुत धन्यवाद",
}

GOODBYE_TERMS = {
    "bye", "goodbye", "good bye", "see you",
    "take care", "फिर मिलेंगे", "अलविदा", "बाय",
}

IDENTITY_TERMS = {
    "who are you", "what are you",
    "your identity", "who is this",
    "आप कौन हैं", "तुम कौन हो", "आप क्या हैं",
}

HELP_TERMS = {
    "help", "what can you do",
    "how can you help", "what do you know",
    "आप क्या बता सकते हैं", "मदद", "मुझे मदद चाहिए",
}


def get_conversation_response(
    message: str,
    language: str
):

    query = clean_query(message)

    if query in GREETING_TERMS:

        if language == "hi":

            return conversation_result(
                (
                    "नमस्ते! Digha Physical Academy में आपका स्वागत है। "
                    "मैं आपको Academy, Trainers, Training Programs, "
                    "Admission और उपलब्ध जानकारी के बारे में बता सकता हूँ। "
                    "आप क्या जानना चाहेंगे?"
                )
            )

        return conversation_result(
            (
                "Hello! Welcome to Digha Physical Academy. "
                "I can help you with academy information, trainers, "
                "training programs, admission and available details. "
                "What would you like to know?"
            )
        )

    if query in THANKS_TERMS:

        if language == "hi":

            return conversation_result(
                "आपका स्वागत है! Digha Physical Academy से जुड़ी "
                "और जानकारी चाहिए तो पूछ सकते हैं।"
            )

        return conversation_result(
            "You're welcome! Feel free to ask if you need more "
            "information about Digha Physical Academy."
        )

    if query in GOODBYE_TERMS:

        if language == "hi":

            return conversation_result(
                "धन्यवाद! Digha Physical Academy के बारे में "
                "जानकारी लेने के लिए आपका आभार। आपका दिन शुभ हो!"
            )

        return conversation_result(
            "Thank you for visiting Digha Physical Academy. "
            "Have a great day!"
        )

    if query in IDENTITY_TERMS:

        if language == "hi":

            return conversation_result(
                "मैं Digha Physical Academy का virtual assistant हूँ। "
                "मैं उपलब्ध verified academy information के आधार पर "
                "आपके सवालों का जवाब देता हूँ।"
            )

        return conversation_result(
            "I am the virtual assistant of Digha Physical Academy. "
            "I help visitors with information available in the "
            "academy knowledge base."
        )

    if query in HELP_TERMS:

        if language == "hi":

            return conversation_result(
                "मैं इन विषयों पर जानकारी देने में मदद कर सकता हूँ:\n"
                "• Academy और Trainers\n"
                "• Training Programs\n"
                "• Admission और Eligibility\n"
                "• Exams और Preparation\n"
                "• Batch information और Contact details\n\n"
                "आप अपना सवाल सामान्य भाषा में पूछ सकते हैं।"
            )

        return conversation_result(
            "I can help you with:\n"
            "• Academy and trainers\n"
            "• Training programs\n"
            "• Admission and eligibility\n"
            "• Exams and preparation\n"
            "• Batch information and contact details\n\n"
            "You can ask your question in your own words."
        )

    # Fees are not confirmed in the knowledge base.
    if query in {
        "fee", "fees", "course fee", "training fee",
        "फीस", "शुल्क", "कितनी फीस",
    }:

        if language == "hi":

            return conversation_result(
                "माफ़ कीजिए, उपलब्ध verified documents में वर्तमान "
                "fees की पुष्टि नहीं है। सही जानकारी के लिए Academy "
                f"से सीधे संपर्क करें: {CONTACT_NUMBER}",
                "no_verified_information"
            )

        return conversation_result(
            "The available verified documents do not confirm the "
            "current fees. Please contact the academy directly "
            f"for accurate information: {CONTACT_NUMBER}",
            "no_verified_information"
        )

    # Exact timings are not confirmed.
    if query in {
        "timing", "timings", "batch timing",
        "batch timings", "class timing", "class timings",
        "समय", "टाइमिंग", "बैच टाइमिंग", "क्लास का समय",
    }:

        if language == "hi":

            return conversation_result(
                "उपलब्ध जानकारी में Morning और Evening batches "
                "का उल्लेख है। Exact timings और वर्तमान batch "
                "availability के लिए Academy से संपर्क करें: "
                f"{CONTACT_NUMBER}"
            )

        return conversation_result(
            "The available information mentions morning and "
            "evening batches. Please contact the academy to "
            f"confirm exact timings and current availability: "
            f"{CONTACT_NUMBER}"
        )

    # Direct contact request.
    if query in {
        "contact", "contact number", "phone",
        "phone number", "mobile number",
        "फोन नंबर", "संपर्क", "संपर्क नंबर", "मोबाइल नंबर",
    }:

        if language == "hi":

            return conversation_result(
                f"Digha Physical Academy का contact number: "
                f"{CONTACT_NUMBER}"
            )

        return conversation_result(
            f"Digha Physical Academy contact number: {CONTACT_NUMBER}"
        )

    return None


# ==================================================
# QUERY ALIASES
# ==================================================

QUERY_ALIASES = {

    # Academy identity and trainers
    "head trainer": "academy identity",
    "co trainer": "academy identity",
    "co-trainer": "academy identity",
    "academy trainer": "academy identity",
    "academy trainers": "academy identity",
    "teaching staff": "academy identity",
    "training staff": "academy identity",
    "who is the trainer": "academy identity",
    "who are the trainers": "academy identity",
    "who is the founder": "academy identity",
    "who is the director": "academy identity",
    "trainer": "academy identity",
    "trainers": "academy identity",
    "coach": "academy identity",
    "coaches": "academy identity",
    "staff": "academy identity",
    "founder": "academy identity",
    "director": "academy identity",
    "vivek kumar": "academy identity",
    "amit kumar": "academy identity",

    # Address and location
    "complete address": "academy address",
    "full address": "academy address",
    "academy address": "academy address",
    "academy location": "academy address",
    "where is the academy": "academy address",
    "address": "academy address",
    "location": "academy address",

    # Admission and registration
    "admission process": "eligibility",
    "admission procedure": "eligibility",
    "registration process": "eligibility",
    "registration procedure": "eligibility",
    "how to get admission": "eligibility",
    "how can i register": "eligibility",
    "how do i register": "eligibility",
    "how do i join": "eligibility",
    "how to join": "eligibility",
    "register for admission": "eligibility",
    "join the academy": "eligibility",
    "admission": "eligibility",
    "admissions": "eligibility",
    "registration": "eligibility",
    "register": "eligibility",
    "apply": "eligibility",
    "application": "eligibility",
    "enroll": "eligibility",
    "enrollment": "eligibility",
    "join": "eligibility",
    "eligibility": "eligibility",

    # Training
    "training programs": "training categories",
    "training program": "training categories",
    "physical training": "training categories",
    "program": "training categories",
    "programs": "training categories",
    "course": "training categories",
    "courses": "training categories",
    "training": "training categories",
    "exercise": "strength training",

    # Examinations
    "exam": "exam categories",
    "exams": "exam categories",
    "examination": "exam categories",
    "examinations": "exam categories",
    "recruitment": "exam categories",

    # Batches
    "batch": "batches",
    "batches": "batches",

    # Individual training categories
    "running": "running track training",
    "jumping": "jumping programs",
    "strength": "strength training",
    "throwing": "throwing power training",
    "fitness": "fitness assessment",
    "method": "training methodology",
    "methodology": "training methodology",
}


def normalize_search_query(message: str) -> str:

    query = clean_query(message)

    # Exact match first.
    if query in QUERY_ALIASES:
        return QUERY_ALIASES[query]

    # Match both single-word and multi-word aliases.
    # Longer phrases have priority.
    matched_targets = []
    occupied_spans = []

    for phrase in sorted(
        QUERY_ALIASES,
        key=len,
        reverse=True
    ):

        pattern = (
            r"(?<!\w)"
            + re.escape(phrase)
            + r"(?!\w)"
        )

        for match in re.finditer(pattern, query):

            start, end = match.span()

            overlaps = any(
                start < old_end and end > old_start
                for old_start, old_end in occupied_spans
            )

            if overlaps:
                continue

            occupied_spans.append((start, end))

            target = QUERY_ALIASES[phrase]

            if target not in matched_targets:
                matched_targets.append(target)

    if matched_targets:
        return " ".join(matched_targets)

    return query


# ==================================================
# SEARCH ENGINE
# ==================================================

def search_records(
    query: str,
    limit: int = 5
):

    query_tokens = tokenize(query)

    if not query_tokens:
        return []

    results = []

    for item in load_knowledge():

        title_tokens = tokenize(
            item.get("title", "")
        )

        category_tokens = tokenize(
            item.get("category", "")
        )

        content_tokens = tokenize(
            item.get("content", "")
        )

        title_matches = query_tokens.intersection(
            title_tokens
        )

        category_matches = query_tokens.intersection(
            category_tokens
        )

        content_matches = query_tokens.intersection(
            content_tokens
        )

        all_matches = (
            title_matches
            | category_matches
            | content_matches
        )

        if not all_matches:
            continue

        # Weighted ranking.
        weighted_score = (
            len(title_matches) * 4
            + len(category_matches) * 2
            + len(content_matches)
        )

        total_possible = len(query_tokens) * 4

        score = weighted_score / total_possible

        # A small content-only match should not dominate.
        if score < 0.25:
            continue

        results.append({
            "id": item["id"],
            "title": item["title"],
            "category": item["category"],
            "content": item["content"],
            "sources": item.get("source", []),
            "score": round(min(score, 1.0), 3),
        })

    results.sort(
        key=lambda result: (
            result["score"],
            result["title"]
        ),
        reverse=True
    )

    return results[:limit]


# ==================================================
# CHAT ANSWER GENERATOR
# ==================================================

def generate_answer(
    message: str,
    language: str
):

    # 1. Safety responses always have priority.
    safe_response = get_safety_response(message)

    if safe_response:

        return {
            "answer": safe_response["content"],
            "results": [safe_response],
            "sources": safe_response["sources"],
            "status": "safety_response",
        }

    # 2. Normal conversation.
    conversation = get_conversation_response(
        message,
        language
    )

    if conversation:
        return conversation

    # 3. Normalize the user's question.
    search_query = normalize_search_query(message)

    # 4. Search verified knowledge.
    results = search_records(
        search_query,
        limit=3
    )

    if not results:

        if language == "hi":

            answer = (
                "क्षमा करें, Digha Physical Academy की उपलब्ध "
                "verified जानकारी में इस सवाल का जवाब नहीं मिला। "
                "कृपया Academy से सीधे संपर्क करके जानकारी की पुष्टि करें: "
                f"{CONTACT_NUMBER}"
            )

        else:

            answer = (
                "Sorry, I could not find verified information "
                "about this question in the available DPA knowledge "
                "base. Please contact the academy directly for "
                f"confirmation: {CONTACT_NUMBER}"
            )

        return {
            "answer": answer,
            "results": [],
            "sources": [],
            "status": "no_verified_information",
        }

    # 5. Prepare answer from verified records.
    answer_parts = []

    for item in results:

        answer_parts.append(
            f"{item['title']}: {item['content']}"
        )

    verified_text = "\n\n".join(answer_parts)

    if language == "hi":

        answer = (
            "DPA के उपलब्ध verified documents के अनुसार:\n\n"
            + verified_text
        )

    else:

        answer = (
            "According to the available verified DPA documents:\n\n"
            + verified_text
        )

    sources = sorted({
        source
        for item in results
        for source in item.get("sources", [])
    })

    return {
        "answer": answer,
        "results": results,
        "sources": sources,
        "status": "knowledge_found",
    }


# ==================================================
# HEALTH CHECK
# ==================================================

@app.get("/health")
async def health():

    try:

        count = len(load_knowledge())
        knowledge_status = "loaded"

    except Exception:

        count = 0
        knowledge_status = "error"

    return {
        "status": "healthy",
        "service": "dpa-ai",
        "version": APP_VERSION,
        "knowledge_base": knowledge_status,
        "knowledge_records": count,
        "llm": "not_connected",
        "chat_api": "available",
    }


# ==================================================
# KNOWLEDGE SEARCH ENDPOINT
# ==================================================

@app.post("/knowledge/search")
async def knowledge_search(
    request: SearchRequest
):

    query = request.query.strip()

    safe_response = get_safety_response(query)

    if safe_response:

        results = [safe_response]
        message = "Safety guidance found."

    else:

        search_query = normalize_search_query(query)

        results = search_records(
            search_query,
            request.limit
        )

        message = (
            "Matching academy information found."
            if results
            else "No verified matching academy information found."
        )

    return {
        "success": True,
        "query": query,
        "normalized_query": (
            normalize_search_query(query)
        ),
        "count": len(results),
        "results": results,
        "message": message,
    }


# ==================================================
# CHAT ENDPOINT
# ==================================================

@app.post("/chat")
async def chat(
    request: ChatRequest
):

    message = request.message.strip()

    response = generate_answer(
        message,
        request.language
    )

    return {
        "success": True,
        "message": message,
        "answer": response["answer"],
        "language": request.language,
        "status": response["status"],
        "sources": response["sources"],
        "llm": "not_connected",
    }
