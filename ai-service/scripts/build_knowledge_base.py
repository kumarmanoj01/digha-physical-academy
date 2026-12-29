import json
from pathlib import Path
from datetime import datetime, timezone

BASE = Path(r"D:\dpa\ai-service\knowledge_base")
BASE.mkdir(parents=True, exist_ok=True)

records = [
    {
        "id": "academy_identity",
        "category": "academy",
        "title": "Academy identity",
        "content": (
            "Digha Physical Academy (DPA) is a physical fitness and recruitment "
            "physical-test training academy. The documents identify Vivek Kumar "
            "as Founder, Director and Head Trainer, and Amit Kumar as Co-Trainer."
        ),
        "source": ["dpa_catalog.pdf", "dpa_exam.pdf"],
        "status": "document_supported"
    },
    {
        "id": "contact",
        "category": "contact",
        "title": "Academy contact",
        "content": "The academy documents list the contact phone number as 7061370400.",
        "source": ["dpa_catalog.pdf", "dpa_exam.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "address",
        "category": "contact",
        "title": "Academy address",
        "content": (
            "The common address printed in the documents is "
            "Makhdumpur Gate No. 88, Digha, Patna - 800011, Bihar, India. "
            "The catalog additionally mentions Bajitpur and Dighaghat. "
            "The complete locality wording requires confirmation."
        ),
        "source": ["dpa_catalog.pdf", "dpa_exam.pdf", "dpa_program.pdf"],
        "status": "requires_confirmation"
    },
    {
        "id": "eligibility",
        "category": "admission",
        "title": "Eligibility mentioned in academy documents",
        "content": (
            "The academy documents mention eligibility from age 15 years and "
            "welcome boys, girls, ladies and gents. Applicants should contact "
            "the academy to confirm current batch-specific eligibility."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "batches",
        "category": "admission",
        "title": "Training batches",
        "content": "The documents mention both morning and evening training batches. Contact the academy to confirm current timings and availability.",
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "training_categories",
        "category": "training",
        "title": "Six physical training categories",
        "content": (
            "The academy program lists six categories and 51 programs: "
            "Running and Track Training (13), Jumping Programs (5), "
            "Strength Training (14), Throwing and Power Training (5), "
            "General Fitness and Assessment (6), and Special Training Programs (8)."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "running",
        "category": "training",
        "title": "Running and track training",
        "content": (
            "The listed programs are 100m, 200m, 400m, 800m, 1500m, 1600m, "
            "5KM, long-distance running, short-distance running, speed running, "
            "sprint running, track running and regular running practice."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "jumping",
        "category": "training",
        "title": "Jumping programs",
        "content": (
            "The listed programs are Long Jump, High Jump, Standing Broad Jump, "
            "Vertical Jump and Triple Jump."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "strength",
        "category": "training",
        "title": "Strength training programs",
        "content": (
            "The listed programs are Push-Ups, Pull-Ups, Chin-Ups, Crunches, "
            "Sit-Ups, Squats, Lunges, Jump Squats, Plank, Dips, Calf Raises, "
            "Burpees, Wall Sit and Bodyweight Training."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "throwing",
        "category": "training",
        "title": "Throwing and power training",
        "content": (
            "The listed programs are Shot Put, Ball Throw, Medicine Ball Throw, "
            "Chest Pass and Overhead Ball Throw."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "fitness_assessment",
        "category": "training",
        "title": "General fitness and assessment",
        "content": (
            "The listed programs are Daily Fitness Practice, Basic Fitness Test, "
            "Running Time Measurement, Strength Assessment, Weekly Fitness "
            "Assessment and Physical Progress Tracking."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "special_training",
        "category": "training",
        "title": "Special training programs",
        "content": (
            "The listed programs are Daily Physical Drill, Team Coordination, "
            "Parade and Marching Practice, Physical Test Practice, Mock Physical "
            "Test, Group Exercise, Discipline Training and Confidence Development."
        ),
        "source": ["dpa_catalog.pdf", "dpa_program.pdf"],
        "status": "document_supported"
    },
    {
        "id": "exam_categories",
        "category": "examinations",
        "title": "Examinations covered in academy documents",
        "content": (
            "The academy documents list 40 examinations across seven groups: "
            "Indian Army (5), Bihar Police and Daroga (6), SSC and CAPF (9), "
            "Railway and RPF (3), Indian Navy (3), Indian Air Force (1), "
            "and Coast Guard, State Police and Guard roles (13)."
        ),
        "source": ["dpa_catalog.pdf", "dpa_exam.pdf"],
        "status": "document_supported"
    },
    {
        "id": "exam_examples",
        "category": "examinations",
        "title": "Examples of examinations listed",
        "content": (
            "Examples listed include Army Agniveer, Bihar Police Constable, "
            "Bihar Police SI (Daroga), SSC GD, SSC CPO, BSF, CRPF, CISF, ITBP, "
            "SSB, RPF, Railway Group-D PET, Navy Agniveer SSR and MR, "
            "Agniveer Vayu, Coast Guard Navik and several state police roles."
        ),
        "source": ["dpa_catalog.pdf", "dpa_exam.pdf"],
        "status": "document_supported"
    },
    {
        "id": "methodology",
        "category": "training",
        "title": "Training methodology described by the academy",
        "content": (
            "The catalog describes baseline assessment, warm-up, track workouts, "
            "event-specific drills, cooldown stretching, stopwatch-based running "
            "trials and periodic fitness assessment."
        ),
        "source": ["dpa_catalog.pdf"],
        "status": "document_supported"
    },
    {
        "id": "recruitment_disclaimer",
        "category": "important_notice",
        "title": "Recruitment eligibility and physical standards notice",
        "content": (
            "Academy documents describe training areas and examinations. They "
            "are not an authoritative source for current government recruitment "
            "eligibility, age limits, physical measurements, PET/PST standards "
            "or selection rules. These can vary by post, category and recruitment "
            "notification. Candidates must check the latest official notification. "
            "The chatbot must not invent or guarantee recruitment standards."
        ),
        "source": ["dpa_catalog.pdf", "dpa_exam.pdf"],
        "status": "approved_safety_notice"
    },
    {
        "id": "selection_claim",
        "category": "important_notice",
        "title": "No guaranteed selection claim",
        "content": (
            "The catalog contains promotional wording about a 100 percent physical "
            "guarantee. The chatbot must not interpret this as guaranteed selection, "
            "guaranteed passing, or a guaranteed recruitment outcome."
        ),
        "source": ["dpa_catalog.pdf"],
        "status": "restricted_promotional_claim"
    }
]

jsonl_path = BASE / "dpa_knowledge.jsonl"
with jsonl_path.open("w", encoding="utf-8") as f:
    for item in records:
        f.write(json.dumps(item, ensure_ascii=False) + "\n")

manifest = {
    "academy": "Digha Physical Academy",
    "created_at_utc": datetime.now(timezone.utc).isoformat(),
    "source_documents": [
        "dpa_catalog.pdf",
        "dpa_exam.pdf",
        "dpa_program.pdf"
    ],
    "record_count": len(records),
    "notes": [
        "Hindi PDF text extraction contains font-mapping corruption.",
        "Knowledge records use readable, cross-checked information.",
        "Academy address wording still requires confirmation.",
        "Government recruitment standards must be checked against current official notifications."
    ]
}

manifest_path = BASE / "source_manifest.json"
manifest_path.write_text(
    json.dumps(manifest, ensure_ascii=False, indent=2),
    encoding="utf-8"
)

print("DPA KNOWLEDGE BASE CREATED")
print(f"Records: {len(records)}")
print(f"Knowledge file: {jsonl_path}")
print(f"Manifest: {manifest_path}")
print("Address status: requires confirmation")