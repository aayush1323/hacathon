import sqlite3
import random
import uuid
from ai_engine import classify_complaint, urgency_score, route_department

complaints = [
    "Road is broken in Dwarka Sector 21",
    "Water supply not coming in Rohini Sector 5",
    "Garbage not collected in Janakpuri",
    "Electricity issue in Laxmi Nagar",
    "Hospital has no doctors in Najafgarh",
    "School building damaged in Uttam Nagar",
    "Bribe demanded in government office in Saket",
    "Drainage overflow in Karol Bagh",
    "Water pipeline leaking in Pitampura",
    "Frequent power cuts in Vasant Kunj",

    "Street lights not working in Dwarka Sector 10",
    "No ambulance available in emergency in Rohini",
    "Teachers absent in school in Palam",
    "Dirty water coming in Rajouri Garden",
    "Electric wires hanging in Chandni Chowk",
    "Corruption in land approval in Gurgaon",
    "Garbage dumping near house in Noida Sector 62",
    "Water shortage in Ghaziabad",
    "Broken road in Faridabad Sector 15",
    "Drainage issue in Mayur Vihar",

    "Power outage in hospital in Delhi Cantt",
    "School toilets not clean in Dwarka Sector 5",
    "Illegal construction in Lajpat Nagar",
    "No street lights in village area",
    "Water tank damaged in rural area",
    "Transformer not working in Bawana",
    "Medical facility poor in village",
    "Delay in issuing certificate in office",
    "Road accident due to potholes in Delhi",
    "Sewage water overflowing in colony",

    "Garbage everywhere in local market",
    "Electricity bill issue in Noida",
    "Water contamination in area",
    "School infrastructure very poor",
    "Bribe asked for government scheme",
    "Street not safe due to no lights",
    "Drain blocked in residential area",
    "No water for 2 days in society",
    "Hospital equipment not working",
    "Power fluctuation damaging appliances"
]

conn = sqlite3.connect("database.db")
c = conn.cursor()

for text in complaints:
    category, confidence, location = classify_complaint(text)
    urgency = urgency_score(text)
    department = route_department(category)

    tracking_id = "JV-" + str(uuid.uuid4())[:8]
    status = random.choice(["Pending", "Resolved", "In Progress"])

    c.execute("""
        INSERT INTO complaints
        (tracking_id, complaint, category, urgency, department, location, status, confidence)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (tracking_id, text, category, urgency, department, location, status, confidence))

conn.commit()
conn.close()

print("Database populated successfully!")