import pandas as pd
import pickle
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

# -------------------------
# Expanded Training Dataset
# -------------------------

data = [
    # Infrastructure
    ("Road is broken in village", "Infrastructure"),
    ("Potholes causing accidents", "Infrastructure"),
    ("Garbage not collected", "Infrastructure"),
    ("Drainage overflow in colony", "Infrastructure"),
    ("Street lights not working", "Infrastructure"),
    ("Bridge damaged and unsafe", "Infrastructure"),
    ("Footpath encroached by vendors", "Infrastructure"),
    ("Sewage water overflowing", "Infrastructure"),
    ("Public park benches broken", "Infrastructure"),
    ("Bus stop shelter damaged", "Infrastructure"),

    # Water
    ("No water supply for three days", "Water"),
    ("Water pipeline leaking", "Water"),
    ("Dirty drinking water from tap", "Water"),
    ("Low water pressure in area", "Water"),
    ("Water tanker not arriving", "Water"),
    ("Water shortage in village", "Water"),
    ("Contaminated water supply", "Water"),
    ("Irregular water supply timing", "Water"),
    ("Water storage tank damaged", "Water"),
    ("Sewage mixing with drinking water", "Water"),

    # Electricity
    ("Electricity not working", "Electricity"),
    ("Frequent power cuts", "Electricity"),
    ("Transformer damaged", "Electricity"),
    ("Voltage fluctuation issue", "Electricity"),
    ("Electric pole leaning dangerously", "Electricity"),
    ("Electric wires hanging low", "Electricity"),
    ("No power in hospital", "Electricity"),
    ("Power supply interrupted daily", "Electricity"),
    ("Streetlight wiring exposed", "Electricity"),
    ("High voltage problem in area", "Electricity"),

    # Health
    ("Hospital has no doctor", "Health"),
    ("Medical facility is poor", "Health"),
    ("Emergency ward not working", "Health"),
    ("No medicines in health center", "Health"),
    ("Ambulance not available", "Health"),
    ("Health workers absent", "Health"),
    ("Primary health center closed", "Health"),
    ("Vaccination camp not organized", "Health"),
    ("Medical equipment broken", "Health"),
    ("Patient care is poor", "Health"),

    # Education
    ("School building damaged", "Education"),
    ("Teachers not available in school", "Education"),
    ("Classrooms have no benches", "Education"),
    ("School toilets not clean", "Education"),
    ("Mid day meal quality poor", "Education"),
    ("Digital classroom not working", "Education"),
    ("School bus service unavailable", "Education"),
    ("Playground unsafe for students", "Education"),
    ("Lack of teachers in rural school", "Education"),
    ("School infrastructure very poor", "Education"),

    # Corruption
    ("Corruption in panchayat office", "Corruption"),
    ("Officials asking for bribe", "Corruption"),
    ("Government funds misused", "Corruption"),
    ("Delay in issuing certificate", "Corruption"),
    ("Bribe demanded for land approval", "Corruption"),
    ("Public funds diverted illegally", "Corruption"),
    ("Fake beneficiaries added", "Corruption"),
    ("Favoritism in scheme allocation", "Corruption"),
    ("Illegal construction approved", "Corruption"),
    ("Transparency lacking in governance", "Corruption"),
]

df = pd.DataFrame(data, columns=["text", "category"])

# -------------------------
# Model Pipeline
# -------------------------

model = Pipeline([
    ("vectorizer", TfidfVectorizer(ngram_range=(1,2))),
    ("classifier", MultinomialNB())
])

model.fit(df["text"], df["category"])

# Save Model
with open("model.pkl", "wb") as f:
    pickle.dump(model, f)

print("Model trained and saved successfully.")