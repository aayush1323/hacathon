import pickle

# Load model
with open("model.pkl", "rb") as f:
    model = pickle.load(f)


# -------------------------
# Urgency Scoring
# -------------------------
def urgency_score(text):
    text = text.lower()

    high_keywords = ["urgent", "immediate", "accident", "danger", "serious"]
    medium_keywords = ["soon", "problem", "issue"]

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
    prediction = model.predict([text])[0]
    probabilities = model.predict_proba([text])[0]
    confidence = max(probabilities) * 100

    # Fallback if confidence low
    if confidence < 50:
        fallback = keyword_fallback(text)
        if fallback:
            prediction = fallback

    return prediction, round(confidence, 2)