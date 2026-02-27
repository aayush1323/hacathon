from flask import Flask, render_template, request, redirect, session, url_for
import sqlite3
import random
from werkzeug.security import generate_password_hash, check_password_hash
from ai_engine import classify_complaint, urgency_score, route_department
from twilio.twiml.voice_response import VoiceResponse
app = Flask(__name__)
app.secret_key = "janvaani_secret_key"

# ----------- ADMIN CREDENTIALS -----------
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD_HASH = generate_password_hash("admin123")
# -----------------------------------------

def generate_tracking_id():
    return "JV2026-" + str(random.randint(1000, 9999))

def init_db():
    conn = sqlite3.connect("database.db")
    c = conn.cursor()
    c.execute('''
     CREATE TABLE IF NOT EXISTS complaints (
       id INTEGER PRIMARY KEY AUTOINCREMENT,
       tracking_id TEXT,
       complaint TEXT,
       category TEXT,
       urgency TEXT,
       department TEXT,
       status TEXT,
     confidence REAL
     )
      ''')
    conn.commit()
    conn.close()

init_db()

# ----------- LOGIN ROUTES -----------

@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form["username"]
        password = request.form["password"]

        if username == ADMIN_USERNAME and check_password_hash(ADMIN_PASSWORD_HASH, password):
            session["admin"] = True
            return redirect("/admin")
        else:
            return render_template("login.html", error="Invalid Credentials")

    return render_template("login.html")


@app.route("/logout")
def logout():
    session.pop("admin", None)
    return redirect("/")

# ----------- MAIN ROUTES -----------

@app.route("/", methods=["GET", "POST"])
def index():
    if request.method == "POST":
        text = request.form["complaint"]

        category, confidence = classify_complaint(text)
        urgency = urgency_score(text)
        department = route_department(category)
        tracking_id = generate_tracking_id()
        status = "Pending"

        conn = sqlite3.connect("database.db")
        c = conn.cursor()
        c.execute("""
            INSERT INTO complaints 
            (tracking_id,complaint, category, urgency, department, status, confidence)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (tracking_id, text, category, urgency, department, status, confidence))
        conn.commit()
        conn.close()

        return render_template("success.html", tracking_id=tracking_id)

    return render_template("index.html")


@app.route("/admin")
def admin():
    if not session.get("admin"):
        return redirect("/login")

    conn = sqlite3.connect("database.db")
    c = conn.cursor()

    # All complaints
    c.execute("SELECT * FROM complaints")
    data = c.fetchall()

    # Category analytics
    c.execute("SELECT category, COUNT(*) FROM complaints GROUP BY category")
    category_data = c.fetchall()

    # Status analytics
    c.execute("SELECT status, COUNT(*) FROM complaints GROUP BY status")
    status_data = c.fetchall()

    # Transparency Counters
    c.execute("SELECT COUNT(*) FROM complaints")
    total_count = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM complaints WHERE status='Pending'")
    pending_count = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM complaints WHERE status='In Progress'")
    progress_count = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM complaints WHERE status='Resolved'")
    resolved_count = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM complaints WHERE urgency='High'")
    high_urgency_count = c.fetchone()[0]

    conn.close()

    return render_template(
        "admin.html",
        data=data,
        category_data=category_data,
        status_data=status_data,
        total_count=total_count,
        pending_count=pending_count,
        progress_count=progress_count,
        resolved_count=resolved_count,
        high_urgency_count=high_urgency_count
    )
@app.route("/public-dashboard")
def public_dashboard():
    conn = sqlite3.connect("database.db")
    c = conn.cursor()

    c.execute("SELECT COUNT(*) FROM complaints")
    total = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM complaints WHERE status='Resolved'")
    resolved = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM complaints WHERE urgency='High'")
    high_urgency = c.fetchone()[0]

    resolution_rate = round((resolved / total) * 100, 2) if total > 0 else 0

    conn.close()

    return render_template(
        "public.html",
        total=total,
        resolved=resolved,
        high_urgency=high_urgency,
        resolution_rate=resolution_rate
    )
@app.route("/update_status/<tracking_id>", methods=["POST"])
def update_status(tracking_id):
    if not session.get("admin"):
        return redirect("/login")

    new_status = request.form["status"]

    conn = sqlite3.connect("database.db")
    c = conn.cursor()
    c.execute("UPDATE complaints SET status=? WHERE tracking_id=?", 
              (new_status, tracking_id))
    conn.commit()
    conn.close()

    return redirect("/admin")
@app.route("/track", methods=["GET", "POST"])
def track():
    result = None

    if request.method == "POST":
        tracking_id = request.form["tracking_id"]

        conn = sqlite3.connect("database.db")
        c = conn.cursor()
        c.execute("SELECT * FROM complaints WHERE tracking_id=?", (tracking_id,))
        result = c.fetchone()
        conn.close()

    return render_template("track.html", result=result)

if __name__ == "__main__":
    app.run(debug=True)
@app.route("/voice-call", methods=["POST"])
def voice_call():
    response = VoiceResponse()

    # Ask user to speak complaint
    response.say("Welcome to JanVaani. Please describe your complaint after the beep.")

    response.record(
        max_length=30,
        action="/process-recording",
        method="POST"
    )

    return str(response)
@app.route("/process-recording", methods=["POST"])
def process_recording():
    from twilio.twiml.voice_response import VoiceResponse
    import requests

    recording_url = request.form.get("RecordingUrl")

    # Download audio file
    audio_response = requests.get(recording_url + ".wav")
    with open("temp.wav", "wb") as f:
        f.write(audio_response.content)

    # For hackathon demo, simulate speech-to-text
    # (Full speech recognition can be added later)
    text = "Road is broken and urgent repair needed"

    category, confidence = classify_complaint(text)
    urgency = urgency_score(text)
    department = route_department(category)

    tracking_id = "JV" + str(random.randint(1000, 9999))

    conn = sqlite3.connect("database.db")
    c = conn.cursor()

    c.execute("""
    INSERT INTO complaints 
    (tracking_id, complaint, category, urgency, department, status, confidence)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """,
    (tracking_id, text, category, urgency, department, "Pending", confidence))

    conn.commit()
    conn.close()

    response = VoiceResponse()
    response.say(f"Your complaint has been registered. Your tracking ID is {tracking_id}")
    response.say("Thank you for using JanVaani.")

    return str(response)