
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

APP_VERSION = "0.8.0"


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
    "kindly",
}


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower().strip())


def clean_query(text: str) -> str:
    return re.sub(
        r"^[\s.,!?;:]+|[\s.,!?;:]+$",
        "",
        normalize_text(text),
    ).strip()


def singularize_token(token: str) -> str:

    protected_endings = ("ss", "us", "is", "ness")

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
        flags=re.UNICODE,
    )

    normalized_tokens = set()

    for token in tokens:

        if len(token) <= 1:
            continue

        if token in STOP_WORDS:
            continue

        normalized_tokens.add(singularize_token(token))

    return normalized_tokens


# ==================================================
# RESPONSE HELPER
# ==================================================

def conversation_result(
    answer: str,
    status: str = "conversation",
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
    "शारीरिक दक्षता मानक",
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
    "100 percent physical guarantee",
    "100% physical guarantee",
    "physical guarantee",
    "selection की guarantee",
    "selection ki guarantee",
    "selection ki guarantee hai",
    "नौकरी की गारंटी",
    "चयन की गारंटी",
    "गारंटीड सिलेक्शन",
)


def contains_any(
    text: str,
    terms: tuple[str, ...],
) -> bool:

    for term in terms:

        if term in ("pet", "pst"):

            if re.search(
                rf"(?<!\w){term}(?!\w)",
                text,
            ):
                return True

        elif term in text:
            return True

    return False


def safety_result(
    record_id: str,
    title: str,
    content: str,
    sources: list[str],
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

    if contains_any(query_lower, RECRUITMENT_TERMS):

        record = next(
            (
                item for item in load_knowledge()
                if item.get("id") == "recruitment_disclaimer"
            ),
            None,
        )

        if record:
            return safety_result(
                record["id"],
                record["title"],
                record["content"],
                record.get("source", []),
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
            [],
        )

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
            ["dpa_catalog.pdf"],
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
    language: str,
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

    if query in {
        "fee", "fees", "course fee", "training fee",
        "फीस", "शुल्क", "कितनी फीस",
    }:

        if language == "hi":
            return conversation_result(
                "माफ़ कीजिए, उपलब्ध verified documents में वर्तमान "
                "fees की पुष्टि नहीं है। सही जानकारी के लिए Academy "
                f"से सीधे संपर्क करें: {CONTACT_NUMBER}",
                "no_verified_information",
            )

        return conversation_result(
            "The available verified documents do not confirm the "
            "current fees. Please contact the academy directly "
            f"for accurate information: {CONTACT_NUMBER}",
            "no_verified_information",
        )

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

    # Academy identity
    "academy identity": "academy identity",
    "academy information": "academy identity",
    "what is dpa": "academy identity",
    "what is digha physical academy": "academy identity",
    "dpa kya hai": "academy identity",
    "digha physical academy kya hai": "academy identity",
    "एकेडमी क्या है": "academy identity",
    "अकादमी क्या है": "academy identity",
    "दीघा फिजिकल एकेडमी क्या है": "academy identity",
    "दीघा फिजिकल अकादमी क्या है": "academy identity",
    "what is dpa": "academy identity",
    "what is digha physical academy": "academy identity",
    "dpa kya hai": "academy identity",
    "digha physical academy kya hai": "academy identity",
    "एकेडमी क्या है": "academy identity",
    "अकादमी क्या है": "academy identity",
    "दीघा फिजिकल एकेडमी क्या है": "academy identity",
    "दीघा फिजिकल अकादमी क्या है": "academy identity",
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
    "founder name": "academy identity",
    "director name": "academy identity",
    "trainer": "academy identity",
    "trainers": "academy identity",
    "coach": "academy identity",
    "coaches": "academy identity",
    "staff": "academy identity",
    "founder": "academy identity",
    "director": "academy identity",
    "vivek kumar": "academy identity",
    "amit kumar": "academy identity",

    "संस्थापक": "academy identity",
    "संस्थापक कौन": "academy identity",
    "संस्थापक कौन हैं": "academy identity",
    "एकेडमी के संस्थापक": "academy identity",
    "अकादमी के संस्थापक": "academy identity",
    "एकेडमी के संस्थापक कौन हैं": "academy identity",
    "अकादमी के संस्थापक कौन हैं": "academy identity",
    "निदेशक": "academy identity",
    "डायरेक्टर": "academy identity",
    "हेड ट्रेनर": "academy identity",
    "ट्रेनर": "academy identity",
    "ट्रेनर्स": "academy identity",
    "ट्रेनर कौन": "academy identity",
    "ट्रेनिंग कौन देता": "academy identity",
    "कोच": "academy identity",
    "विवेक कुमार": "academy identity",
    "अमित कुमार": "academy identity",
    "academy ke founder": "academy identity",
    "academy ka founder": "academy identity",
    "founder kaun hai": "academy identity",
    "trainer kaun hai": "academy identity",
    "training kaun deta hai": "academy identity",

    # Address
    "complete address": "academy address",
    "full address": "academy address",
    "academy address": "academy address",
    "academy location": "academy address",
    "where is the academy": "academy address",
    "how can i reach the academy": "academy address",
    "how do i get to dpa": "academy address",
    "directions to academy": "academy address",
    "एकेडमी कैसे पहुँच सकता हूँ": "academy address",
    "एकेडमी कैसे पहुँचूँ": "academy address",
    "अकादमी तक कैसे जाएँ": "academy address",
    "एकेडमी तक कैसे पहुँचें": "academy address",
    "एकेडमी कहाँ मिलेगी": "academy address",
    "how can i reach the academy": "academy address",
    "how do i get to dpa": "academy address",
    "directions to academy": "academy address",
    "एकेडमी कैसे पहुँच सकता हूँ": "academy address",
    "एकेडमी कैसे पहुँचूँ": "academy address",
    "अकादमी तक कैसे जाएँ": "academy address",
    "एकेडमी तक कैसे पहुँचें": "academy address",
    "एकेडमी कहाँ मिलेगी": "academy address",
    "where is dpa": "academy address",
    "google maps": "academy address",
    "google map": "academy address",
    "google map location": "academy address",
    "map location": "academy address",
    "address": "academy address",
    "location": "academy address",

    "पता": "academy address",
    "पूरा पता": "academy address",
    "एकेडमी का पता": "academy address",
    "अकादमी का पता": "academy address",
    "एकेडमी कहाँ है": "academy address",
    "एकेडमी कहां है": "academy address",
    "अकादमी कहाँ है": "academy address",
    "अकादमी कहां है": "academy address",
    "लोकेशन": "academy address",
    "कहाँ स्थित": "academy address",
    "कहां स्थित": "academy address",
    "गूगल मैप": "academy address",
    "गूगल मैप्स": "academy address",
    "गूगल मैप पर": "academy address",
    "मैप पर": "academy address",
    "academy ka pata": "academy address",
    "academy kahan hai": "academy address",
    "academy kaha hai": "academy address",
    "google maps par": "academy address",
    "location kya hai": "academy address",
    "address kya hai": "academy address",

    # Admission and eligibility
    "admission process": "admission process",
    "admission procedure": "admission process",
    "registration process": "admission process",
    "registration procedure": "admission process",
    "how to get admission": "admission process",
    "how can i register": "admission process",
    "how do i register": "admission process",
    "how do i join": "admission process",
    "how to join": "admission process",
    "register for admission": "admission process",
    "join the academy": "admission process",
    "admission": "admission process",
    "admissions": "admission process",
    "registration": "admission process",
    "register": "admission process",
    "apply": "admission process",
    "application": "admission process",
    "enroll": "admission process",
    "enrollment": "admission process",
    "join": "admission process",
    "eligibility": "eligibility",

    "एडमिशन": "admission process",
    "प्रवेश": "admission process",
    "दाखिला": "admission process",
    "रजिस्ट्रेशन": "admission process",
    "पंजीकरण": "admission process",
    "जुड़ना": "admission process",
    "कैसे जुड़ें": "admission process",
    "कैसे एडमिशन लें": "admission process",
    "एडमिशन कैसे लें": "admission process",
    "एडमिशन कैसे मिलेगा": "admission process",
    "प्रवेश कैसे लें": "admission process",
    "दाखिला कैसे लें": "admission process",
    "एकेडमी में कैसे जुड़ें": "admission process",
    "अकादमी में कैसे जुड़ें": "admission process",
    "admission kaise le": "admission process",
    "admission kaise milega": "admission process",
    "join kaise kare": "admission process",
    "academy join kaise kare": "admission process",
    "registration kaise kare": "admission process",

    # Training
    "training programs": "training categories",
    "training program": "training categories",
    "physical training": "training categories",
    "training categories": "training categories",
    "program": "training categories",
    "programs": "training categories",
    "course": "training categories",
    "courses": "training categories",
    "training": "training categories",
    "exercise": "strength training",

    "प्रशिक्षण": "training categories",
    "ट्रेनिंग": "training categories",
    "कार्यक्रम": "training categories",
    "कोर्स": "training categories",
    "कौन से कोर्स": "training categories",
    "कौन-कौन से कोर्स": "training categories",
    "क्या सिखाते हैं": "training categories",
    "किस तरह की ट्रेनिंग": "training categories",
    "कौन सी ट्रेनिंग": "training categories",
    "training mein kya hota hai": "training categories",
    "kaun se course": "training categories",
    "kaun kaun se course": "training categories",

    # Examinations
    "exam categories": "exam categories",
    "exam": "exam categories",
    "exams": "exam categories",
    "examination": "exam categories",
    "examinations": "exam categories",
    "recruitment": "exam categories",

    "परीक्षा": "exam categories",
    "परीक्षाएं": "exam categories",
    "परीक्षाओं": "exam categories",
    "भर्ती": "exam categories",
    "कौन सी परीक्षा": "exam categories",
    "किन परीक्षाओं": "exam categories",
    "किस परीक्षा की तैयारी": "exam categories",
    "कौन-कौन सी भर्ती": "exam categories",
    "kaun si pariksha": "exam categories",
    "kin exams ki taiyari": "exam categories",

    # Batches
    "batch": "batches",
    "batches": "batches",
    "बैच": "batches",
    "बैच कब": "batches",
    "बैच का समय": "batches",
    "बैच कब शुरू": "batches",
    "batch timing": "batches",
    "batch timings": "batches",

    # Individual categories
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

    if query in QUERY_ALIASES:
        return QUERY_ALIASES[query]

    matched_targets = []
    occupied_spans = []

    for phrase in sorted(
        QUERY_ALIASES,
        key=len,
        reverse=True,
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

# Exact intent mapping.
# Only verified records are selected for known intents.

PREFERRED_RECORDS = {
    "academy identity": ["academy_identity"],
    "academy address": ["address"],
    "admission process": ["eligibility", "batches"],
    "eligibility": ["eligibility"],
    "training categories": ["training_categories"],
    "exam categories": ["exam_categories"],
    "batches": ["batches"],
    "running track training": ["running"],
    "jumping programs": ["jumping"],
    "strength training": ["strength"],
    "throwing power training": ["throwing"],
    "fitness assessment": ["fitness_assessment"],
    "training methodology": ["methodology"],
}


def search_records(
    query: str,
    limit: int = 5,
):

    query = clean_query(query)
    records = load_knowledge()

    preferred_ids = PREFERRED_RECORDS.get(query)

    if preferred_ids:

        selected = []

        for record_id in preferred_ids:

            for item in records:

                if item.get("id") == record_id:

                    selected.append({
                        "id": item["id"],
                        "title": item["title"],
                        "category": item["category"],
                        "content": item["content"],
                        "sources": item.get("source", []),
                        "score": 1.0,
                    })

                    break

        return selected[:limit]

    query_tokens = tokenize(query)

    if not query_tokens:
        return []

    results = []

    for item in records:

        title_tokens = tokenize(item.get("title", ""))
        category_tokens = tokenize(item.get("category", ""))
        content_tokens = tokenize(item.get("content", ""))

        title_matches = query_tokens.intersection(title_tokens)
        category_matches = query_tokens.intersection(category_tokens)
        content_matches = query_tokens.intersection(content_tokens)

        all_matches = (
            title_matches
            | category_matches
            | content_matches
        )

        if not all_matches:
            continue

        weighted_score = (
            len(title_matches) * 4
            + len(category_matches) * 2
            + len(content_matches)
        )

        total_possible = len(query_tokens) * 4
        score = weighted_score / total_possible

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
            result["title"],
        ),
        reverse=True,
    )

    return results[:limit]


# ==================================================
# CHAT ANSWER GENERATOR
# ==================================================

def generate_answer(
    message: str,
    language: str,
):

    # 1. Safety responses always have priority.
    safe_response = get_safety_response(message)

    if safe_response:

        safety_content = safe_response["content"]

        if language == "hi":

            if safe_response["id"] == "selection_safety_notice":

                safety_content = (
                    "Digha Physical Academy शारीरिक प्रशिक्षण "
                    "और तैयारी कराती है। प्रशिक्षण से सरकारी नौकरी "
                    "में चयन, शारीरिक परीक्षा पास होने या किसी "
                    "भर्ती के परिणाम की गारंटी नहीं मिलती। "
                    "चयन संबंधित भर्ती प्रक्रिया और आधिकारिक "
                    "नियमों पर निर्भर करता है।"
                )

            elif safe_response["id"] in (
                "recruitment_disclaimer",
                "recruitment_safety_notice",
            ):

                safety_content = (
                    "अकादमी के दस्तावेज वर्तमान सरकारी भर्ती की "
                    "पात्रता, आयु सीमा, शारीरिक माप या PET/PST "
                    "मानकों की आधिकारिक पुष्टि नहीं करते। "
                    "ये नियम भर्ती की अधिसूचना के अनुसार बदल सकते हैं। "
                    "कृपया नवीनतम आधिकारिक अधिसूचना देखें।"
                )

        return {
            "answer": safety_content,
            "results": [safe_response],
            "sources": safe_response["sources"],
            "status": "safety_response",
        }

    # 2. Normal conversation.
    conversation = get_conversation_response(
        message,
        language,
    )

    if conversation:
        return conversation

    # 3. Normalize the user's question.
    search_query = normalize_search_query(message)

    # 4. Search verified knowledge.
    results = search_records(
        search_query,
        limit=3,
    )

    # 5. No verified information found.
    if not results:

        if language == "hi":

            answer = (
                "क्षमा करें, Digha Physical Academy की उपलब्ध "
                "सत्यापित जानकारी में इस सवाल का जवाब नहीं मिला। "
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

    # 6. Verified Hindi translations.
    HINDI_RECORDS = {

        "academy_identity": (
            "Digha Physical Academy (DPA) एक शारीरिक फिटनेस "
            "और भर्ती संबंधी शारीरिक परीक्षा की तैयारी कराने वाली अकादमी है। "
            "उपलब्ध दस्तावेजों के अनुसार विवेक कुमार अकादमी के "
            "संस्थापक, निदेशक और मुख्य प्रशिक्षक हैं। "
            "अमित कुमार सह-प्रशिक्षक हैं।"
        ),

        "address": (
            "Digha Physical Academy का पता: "
            "C/O Vivek Kumar, Makhdumpur Gate, Gate No. 88, "
            "Near Marine Drive, Digha, Patna, Bihar 800011, India."
        ),

        "eligibility": (
            "अकादमी के दस्तावेजों के अनुसार प्रवेश के लिए "
            "न्यूनतम आयु 15 वर्ष बताई गई है। "
            "लड़के, लड़कियाँ, महिलाएँ और पुरुष प्रशिक्षण के लिए "
            "संपर्क कर सकते हैं। अपनी बैच के अनुसार पात्रता की "
            "पुष्टि अकादमी से करें।"
        ),

        "batches": (
            "अकादमी के दस्तावेजों में सुबह और शाम, दोनों समय "
            "के प्रशिक्षण बैचों का उल्लेख है। वर्तमान समय और "
            "सीट की उपलब्धता के लिए अकादमी से संपर्क करें।"
        ),

        "training_categories": (
            "अकादमी के कार्यक्रम में छह श्रेणियों के अंतर्गत "
            "कुल 51 प्रशिक्षण कार्यक्रम हैं:\n"
            "1. दौड़ और ट्रैक प्रशिक्षण – 13 कार्यक्रम\n"
            "2. जंपिंग प्रशिक्षण – 5 कार्यक्रम\n"
            "3. शक्ति प्रशिक्षण – 14 कार्यक्रम\n"
            "4. थ्रोइंग और पावर प्रशिक्षण – 5 कार्यक्रम\n"
            "5. सामान्य फिटनेस और मूल्यांकन – 6 कार्यक्रम\n"
            "6. विशेष प्रशिक्षण कार्यक्रम – 8 कार्यक्रम"
        ),
    }

    # 7. Prepare answer in the selected language.
    if language == "hi":

        answer_parts = []

        for item in results:

            hindi_content = HINDI_RECORDS.get(item["id"])

            if hindi_content:
                answer_parts.append(hindi_content)

            else:
                answer_parts.append(
                    f"{item['title']}: {item['content']}"
                )

        verified_text = "\n\n".join(answer_parts)

        answer = (
            "DPA के उपलब्ध सत्यापित दस्तावेजों के अनुसार:\n\n"
            + verified_text
        )

    else:

        answer_parts = []

        for item in results:

            answer_parts.append(
                f"{item['title']}: {item['content']}"
            )

        verified_text = "\n\n".join(answer_parts)

        answer = (
            "According to the available verified DPA documents:\n\n"
            + verified_text
        )

    # Add direct contact guidance to admission and registration answers.
    if search_query == "admission process":
        if language == "hi":
            answer += "\n\nरजिस्ट्रेशन और प्रवेश की प्रक्रिया के लिए अकादमी से सीधे संपर्क करें: " + CONTACT_NUMBER
        else:
            answer += "\n\nFor registration and admission details, contact the academy directly: " + CONTACT_NUMBER

    # 8. Collect sources and return the final response.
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
    request: SearchRequest,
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
            request.limit,
        )

        message = (
            "Matching academy information found."
            if results
            else "No verified matching academy information found."
        )

    return {
        "success": True,
        "query": query,
        "normalized_query": normalize_search_query(query),
        "count": len(results),
        "results": results,
        "message": message,
    }


# ==================================================
# CHAT ENDPOINT
# ==================================================

@app.post("/chat")
async def chat(
    request: ChatRequest,
):

    message = request.message.strip()

    response = generate_answer(
        message,
        request.language,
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
