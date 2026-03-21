import pickle
import re

# Load model
with open("model.pkl", "rb") as f:
    model = pickle.load(f)


# -------------------------
# Text Cleaning
# -------------------------
def clean_text(text):
    text = text.lower()
    text = re.sub(r'[^a-zA-Z0-9\s]', '', text)
    return text


# -------------------------
# Location Extraction
# -------------------------
def extract_location(text):
    text = text.lower()

    # Simple rule-based detection
    keywords = ["in", "at", "near", "area", "village", "sector"]

    words = text.split()
    for i, word in enumerate(words):
        if word in keywords and i + 1 < len(words):
            return " ".join(words[i+1:i+4])  # take next 2-3 words

    return "Unknown"


# -------------------------
# Urgency Scoring
# -------------------------
def urgency_score(text):
    text = text.lower()

    high_keywords = [
        "urgent", "immediate", "accident", "danger", "serious",
        "emergency", "life threatening", "critical", "fire", "hospital"
    ]

    medium_keywords = [
        "soon", "problem", "issue", "delay", "not working", "complaint"
    ]

    if any(word in text for word in high_keywords):
        return "High"
    elif any(word in text for word in medium_keywords):
        return "Medium"
    else:
        return "Low"


# -------------------------
# Department Routing
# -------------------------
def route_department(category):
    mapping = {
        "Infrastructure": "Municipal Department",
        "Water": "Water Supply Department",
        "Electricity": "Electricity Board",
        "Health": "Health Department",
        "Education": "Education Department",
        "Corruption": "Anti-Corruption Bureau"
    }

    return mapping.get(category, "General Administration")


# -------------------------
# Keyword Fallback
# -------------------------
def keyword_fallback(text):
    text = text.lower()

    if any(word in text for word in ["water", "pipeline", "tap"]):
        return "Water"
    if any(word in text for word in ["road", "garbage", "drain", "bridge"]):
        return "Infrastructure"
    if any(word in text for word in ["electricity", "power", "transformer", "voltage"]):
        return "Electricity"
    if any(word in text for word in ["hospital", "doctor", "medical"]):
        return "Health"
    if any(word in text for word in ["school", "teacher", "classroom"]):
        return "Education"
    if any(word in text for word in ["corruption", "bribe", "fund"]):
        return "Corruption"

    return None


# -------------------------
# Main Classification
# -------------------------
def classify_complaint(text):
    cleaned = clean_text(text)

    prediction = model.predict([cleaned])[0]
    probabilities = model.predict_proba([cleaned])[0]
    confidence = max(probabilities) * 100

    # Fallback if confidence low
    if confidence < 60:
        fallback = keyword_fallback(cleaned)
        if fallback:
            prediction = fallback

    location = extract_location(text)

    return prediction, round(confidence, 2), location