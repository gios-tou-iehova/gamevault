#!/usr/bin/env python3
import hashlib
import json
import os
import re
import site
import sys
from datetime import datetime, timedelta
from typing import Any

# Ensure user site-packages (e.g. rapidocr_onnxruntime, pymupdf, PIL) are on sys.path even under stripped PHP env
user_site = site.getusersitepackages()
if user_site and user_site not in sys.path and os.path.isdir(user_site):
    sys.path.append(user_site)
win_user_site = r"C:\Users\benjamin\AppData\Roaming\Python\Python314\site-packages"
if os.path.isdir(win_user_site) and win_user_site not in sys.path:
    sys.path.append(win_user_site)

from PIL import ExifTags, Image

def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def check_image_forensics(path: str) -> dict[str, Any]:
    info: dict[str, Any] = {
        "width": 0,
        "height": 0,
        "software_tag": None,
        "tampering_detected": False,
        "exif_present": False,
    }
    try:
        with Image.open(path) as img:
            info["width"], info["height"] = img.size
            exif = img.getexif()
            if exif:
                info["exif_present"] = True
                for tag_id, val in exif.items():
                    tag = ExifTags.TAGS.get(tag_id, tag_id)
                    if str(tag).lower() in ("software", "processingsoftware", "creatortool"):
                        sval = str(val)
                        info["software_tag"] = sval
                        suspicious = ["photoshop", "gimp", "canva", "pixlr", "picsart", "snapseed", "lightroom", "illustrator"]
                        if any(s in sval.lower() for s in suspicious):
                            info["tampering_detected"] = True
    except Exception:
        pass
    return info


def extract_text_from_pdf(path: str) -> tuple[str, list[str]]:
    import fitz
    doc = fitz.open(path)
    texts = []
    temp_imgs = []
    for i, page in enumerate(doc):
        if i >= 3:
            break
        t = page.get_text("text").strip()
        if t:
            texts.append(t)
        else:
            pix = page.get_pixmap(dpi=180)
            tmp = f"{path}_page_{i}.png"
            pix.save(tmp)
            temp_imgs.append(tmp)
    doc.close()
    return "\n".join(texts), temp_imgs


def run_ocr(image_paths: list[str]) -> str:
    from rapidocr_onnxruntime import RapidOCR
    ocr = RapidOCR()
    lines = []
    for p in image_paths:
        res, _ = ocr(p)
        if res:
            for item in res:
                if len(item) >= 2 and item[1]:
                    lines.append(str(item[1]))
    return "\n".join(lines)


def extract_dates(text: str) -> list[datetime]:
    found: list[datetime] = []
    patterns = [
        (r"\b(\d{4}[-/]\d{1,2}[-/]\d{1,2})\b", ["%Y-%m-%d", "%Y/%m/%d"]),
        (r"\b(\d{1,2}[-/]\d{1,2}[-/]\d{4})\b", ["%m/%d/%Y", "%d/%m/%Y", "%m-%d-%Y", "%d-%m-%Y"]),
        (r"\b(\d{1,2}[-/]\d{1,2}[-/]\d{2})\b", ["%m/%d/%y", "%d/%m/%y"]),
        (r"\b([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b", ["%B %d, %Y", "%b %d, %Y", "%B %d %Y", "%b %d %Y"]),
        (r"\b(\d{1,2}\s+[A-Za-z]{3,9}\s+\d{4})\b", ["%d %B %Y", "%d %b %Y"]),
    ]
    for pat, fmts in patterns:
        for m in re.findall(pat, text):
            cleaned = re.sub(r"\s+", " ", m.strip())
            for fmt in fmts:
                try:
                    dt = datetime.strptime(cleaned, fmt)
                    if 2020 <= dt.year <= 2035:
                        found.append(dt)
                        break
                except ValueError:
                    continue
    return found


def extract_amounts(text: str) -> list[float]:
    amounts = []
    for m in re.findall(r"(?:\$|USD\s*|€|£)?\b(\d{1,5}(?:,\d{3})*\.\d{2})\b", text, re.I):
        try:
            amounts.append(float(m.replace(",", "")))
        except ValueError:
            pass
    for m in re.findall(r"(?:\$|USD\s*)(\d{2,5})\b", text, re.I):
        try:
            amounts.append(float(m))
        except ValueError:
            pass
    return sorted(set(amounts))


def analyze_receipt(payload: dict[str, Any]) -> dict[str, Any]:
    path = payload["file_path"]
    mode = payload.get("mode", "itunes")  # itunes | btc | manual
    expected_amount = float(payload.get("expected_amount", 0))
    receipt_number = str(payload.get("receipt_number", "")).strip()
    txid = str(payload.get("txid", "")).strip().lower()

    if not os.path.exists(path):
        return {"passed": False, "rejection_reasons": ["Uploaded receipt file was not found on server."]}

    file_hash = sha256_file(path)
    ext = os.path.splitext(path)[1].lower()
    temp_imgs: list[str] = []
    ocr_text = ""
    forensics = {"width": 0, "height": 0, "software_tag": None, "tampering_detected": False}

    try:
        if ext == ".pdf":
            pdf_text, temp_imgs = extract_text_from_pdf(path)
            ocr_text = pdf_text
            if temp_imgs:
                ocr_text = (ocr_text + "\n" + run_ocr(temp_imgs)).strip()
        else:
            forensics = check_image_forensics(path)
            if forensics["width"] < 200 or forensics["height"] < 200:
                return {
                    "passed": False,
                    "file_sha256": file_hash,
                    "forensics": forensics,
                    "rejection_reasons": [
                        f"Image resolution too low ({forensics['width']}x{forensics['height']}). Upload a clear, full-size receipt."
                    ],
                }
            ocr_text = run_ocr([path])
    finally:
        for t in temp_imgs:
            if os.path.exists(t):
                os.remove(t)

    upper = ocr_text.upper()
    dates = extract_dates(ocr_text)
    amounts = extract_amounts(ocr_text)

    reasons: list[str] = []
    warnings: list[str] = []
    score = 0

    if forensics.get("tampering_detected"):
        reasons.append(
            f"Forensic Check Failed: Editing software detected in image metadata ({forensics.get('software_tag')})."
        )
    else:
        score += 20

    if len(ocr_text.strip()) < 15:
        reasons.append("OCR Check Failed: Could not read clear text from the uploaded receipt.")
    else:
        score += 20

    # Date validation (must have a valid date, not >1 day in future, not >30 days old)
    now = datetime.now()
    valid_dates = [d for d in dates if d <= now + timedelta(days=1)]
    recent_dates = [d for d in valid_dates if d >= now - timedelta(days=30)]

    if not dates:
        reasons.append("Date Check Failed: No valid purchase/transaction date could be detected on the receipt.")
    elif not valid_dates:
        reasons.append("Date Check Failed: Receipt date is in the future.")
    elif not recent_dates:
        oldest_str = max(valid_dates).strftime("%Y-%m-%d")
        reasons.append(f"Date Check Failed: Receipt date ({oldest_str}) is older than 30 days.")
    else:
        score += 20

    # Amount check
    if expected_amount > 0:
        matching_amounts = [a for a in amounts if a >= expected_amount * 0.95]
        if not amounts:
            reasons.append("Amount Check Failed: No monetary amount detected on the receipt.")
        elif not matching_amounts:
            reasons.append(
                f"Amount Check Failed: Highest detected amount (${max(amounts):.2f}) is below required ${expected_amount:.2f}."
            )
        else:
            score += 20
    else:
        score += 20

    # Mode-specific strict keyword & reference verification
    if mode == "itunes" or mode.startswith("gift_card_"):
        brand = "itunes" if mode == "itunes" else mode.replace("gift_card_", "")
        brand_keywords = {
            "itunes": ["APPLE", "ITUNES", "APP STORE"],
            "apple_itunes": ["APPLE", "ITUNES", "APP STORE"],
            "amazon": ["AMAZON", "AMZN"],
            "steam": ["STEAM", "VALVE"],
            "playstation": ["PLAYSTATION", "PSN", "SONY"],
            "xbox": ["XBOX", "MICROSOFT"],
            "google_play": ["GOOGLE", "GOOGLE PLAY"],
            "nintendo": ["NINTENDO", "ESHOP"],
            "roblox": ["ROBLOX"],
            "razer_gold": ["RAZER", "RAZER GOLD"],
        }.get(brand, [])

        common_store_kws = [
            "GIFT", "CARD", "ACTIVATED", "WALMART", "TARGET", "BEST BUY",
            "CVS", "WALGREENS", "TOTAL", "SUBTOTAL", "RECEIPT", "AUTH", "PIN", "SERIAL"
        ]
        retail_hits = [kw for kw in (brand_keywords + common_store_kws) if kw in upper]
        if len(retail_hits) < 2:
            reasons.append(
                f"Receipt Check Failed: Receipt does not show authentic {brand.replace('_', ' ').upper()} or store purchase indicators (store name, gift card, activation, total)."
            )
        else:
            score += 20
        if receipt_number and len(receipt_number) >= 4:
            if receipt_number.upper() not in upper:
                warnings.append(
                    f"Entered receipt number '{receipt_number}' was not matched verbatim in OCR; flagged for admin eye-check."
                )
    elif mode == "btc":
        btc_hits = [
            kw for kw in ["BTC", "BITCOIN", "SENT", "CONFIRMED", "COMPLETED", "TXID", "HASH", "FEE", "WALLET", "TRANSFER"]
            if kw in upper
        ]
        if len(btc_hits) < 2:
            reasons.append("BTC Receipt Check Failed: Screenshot does not appear to be a valid Bitcoin transfer receipt.")
        else:
            score += 20
        if txid and txid[:8].upper() not in upper:
            warnings.append("TXID prefix not visible in screenshot OCR (verified via blockchain instead).")
    else:
        gen_hits = [kw for kw in ["TOTAL", "RECEIPT", "INVOICE", "PAID", "AMOUNT", "DATE", "ORDER", "PAYMENT"] if kw in upper]
        if len(gen_hits) < 2:
            reasons.append("Receipt Check Failed: Document lacks standard receipt/payment fields (Total, Date, Paid/Receipt).")
        else:
            score += 20

    return {
        "passed": len(reasons) == 0,
        "confidence_score": min(100, score),
        "file_sha256": file_hash,
        "forensics": forensics,
        "extracted_dates": [d.strftime("%Y-%m-%d") for d in dates],
        "extracted_amounts": amounts,
        "rejection_reasons": reasons,
        "warnings": warnings,
        "ocr_text_preview": ocr_text[:600],
    }


if __name__ == "__main__":
    raw = sys.stdin.read()
    payload = json.loads(raw)
    result = analyze_receipt(payload)
    print(json.dumps(result))
