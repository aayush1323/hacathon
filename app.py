from flask import Flask, render_template, request, redirect, session, url_for
import sqlite3
import random
from werkzeug.security import generate_password_hash, check_password_hash
from ai_engine import classify_complaint, urgency_score, route_department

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
            text TEXT,
            category TEXT,
            urgency TEXT,
            department TEXT,
            status TEXT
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

        category = classify_complaint(text)
        urgency = urgency_score(text)
        department = route_department(category)
        tracking_id = generate_tracking_id()
        status = "Pending"

        conn = sqlite3.connect("database.db")
        c = conn.cursor()
        c.execute("""
            INSERT INTO complaints 
            (tracking_id, text, category, urgency, department, status)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (tracking_id, text, category, urgency, department, status))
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
    c.execute("SELECT * FROM complaints")
    data = c.fetchall()

    # Count by Category
    c.execute("SELECT category, COUNT(*) FROM complaints GROUP BY category")
    category_data = c.fetchall()

    # Count by Status
    c.execute("SELECT status, COUNT(*) FROM complaints GROUP BY status")
    status_data = c.fetchall()

    conn.close()

    return render_template("admin.html",
                           data=data,
                           category_data=category_data,
                           status_data=status_data)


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