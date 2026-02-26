import pickle

# Load trained model and vectorizer
model = pickle.load(open("model.pkl", "rb"))
vectorizer = pickle.load(open("vectorizer.pkl", "rb"))

def classify_complaint(text):
    X = vectorizer.transform([text])
    category = model.predict(X)[0]
    return category

def urgency_score(text):
    keywords = ["urgent", "danger", "immediate", "accident", "serious"]
    score = 0
    
    for word in keywords:
        if word in text.lower():
            score += 5

    if score >= 5:
        return "High"
    elif score >= 3:
        return "Medium"
    else:
        return "Low"

def route_department(category):
    mapping = {
        "Infrastructure": "PWD Department",
        "Water": "Water Supply Department",
        "Electricity": "Electric Board",
        "Health": "Health Department",
        "Education": "Education Department",
        "Corruption": "Anti-Corruption Bureau"
    }
    return mapping.get(category, "General Department")