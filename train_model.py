import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
import pickle

# Sample training dataset (You can expand this later)
data = {
    "text": [
        "Road is broken in village",
        "There is no water supply for three days",
        "Electricity is not working in our area",
        "Hospital has no doctor available",
        "School building is damaged",
        "There is corruption in panchayat office",
        "Garbage is not collected",
        "Street lights are not working",
        "Water pipeline is leaking",
        "Medical facility is poor"
    ],
    "category": [
        "Infrastructure",
        "Water",
        "Electricity",
        "Health",
        "Education",
        "Corruption",
        "Infrastructure",
        "Electricity",
        "Water",
        "Health"
    ]
}

# Convert to DataFrame
df = pd.DataFrame(data)

# Convert text to numerical features
vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(df["text"])

# Train model
model = LogisticRegression()
model.fit(X, df["category"])

# Save model and vectorizer
pickle.dump(model, open("model.pkl", "wb"))
pickle.dump(vectorizer, open("vectorizer.pkl", "wb"))

print("Model trained and saved successfully!")