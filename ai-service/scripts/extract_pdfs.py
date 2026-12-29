
import json
from pathlib import Path

import fitz

BASE_DIR = Path(__file__).resolve().parents[1]
PDF_DIR = BASE_DIR.parent / "public" / "documents"
OUTPUT_DIR = BASE_DIR / "knowledge_base"

PDF_FILES = [
    "dpa_catalog.pdf",
    "dpa_program.pdf",
    "dpa_exam.pdf",
]


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    records = []
    report = []

    for filename in PDF_FILES:
        pdf_path = PDF_DIR / filename

        if not pdf_path.exists():
            print(f"MISSING: {pdf_path}")
            continue

        document = fitz.open(pdf_path)
        extracted_pages = 0
        empty_pages = []

        print(f"\nProcessing: {filename}")
        print(f"Total pages: {len(document)}")

        for page_number, page in enumerate(document, start=1):
            page_text = page.get_text("text").strip()

            if not page_text:
                empty_pages.append(page_number)
                continue

            records.append({
                "source": filename,
                "page": page_number,
                "text": page_text,
            })

            extracted_pages += 1

        report.append({
            "source": filename,
            "total_pages": len(document),
            "extracted_pages": extracted_pages,
            "empty_pages": empty_pages,
        })

        print(f"Extracted pages: {extracted_pages}")
        print(f"Empty pages: {empty_pages}")

        document.close()

    output_file = OUTPUT_DIR / "extracted_documents.jsonl"
    report_file = OUTPUT_DIR / "extraction_report.json"

    with output_file.open("w", encoding="utf-8") as file:
        for record in records:
            file.write(
                json.dumps(record, ensure_ascii=False) + "\n"
            )

    with report_file.open("w", encoding="utf-8") as file:
        json.dump(report, file, ensure_ascii=False, indent=2)

    print("\n========== EXTRACTION COMPLETE ==========")
    print(f"Total extracted pages: {len(records)}")
    print(f"JSONL: {output_file}")
    print(f"Report: {report_file}")


if __name__ == "__main__":
    main()
