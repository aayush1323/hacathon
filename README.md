# JanVaani – AI-Powered Civic Intelligence Infrastructure 🇮🇳

## 🏛 Problem Statement

India’s grievance redressal systems are often manual, slow, and lack transparency. Citizens struggle to report issues efficiently, and administrators face difficulty prioritizing and routing complaints effectively.

---

## 💡 Solution

JanVaani is an AI-powered civic complaint management platform that:

- Automatically classifies complaints using Machine Learning
- Detects urgency levels (High / Medium / Low)
- Routes complaints to relevant government departments
- Generates tracking IDs for transparency
- Provides real-time analytics dashboards
- Enables voice-based complaint submission

---

## 🤖 AI Engine

- Model: TF-IDF + Multinomial Naive Bayes
- Bi-gram vectorization for contextual understanding
- Confidence scoring for explainable AI
- Keyword fallback logic for robustness
- Urgency scoring engine
- Automated department routing

---

## 📊 System Features

### Citizen Side
- Voice-based complaint submission
- Tracking ID generation
- Complaint status tracking
- Public transparency dashboard

### Admin Side
- Complaint classification overview
- Urgency tagging
- Confidence score display
- Status update system
- Analytics visualization
- Resolution rate monitoring

---

## 🏗 System Architecture

User Input (Text/Voice)
        ↓
Flask Backend
        ↓
AI Classification Engine
        ↓
Urgency Detection + Routing
        ↓
SQLite Database
        ↓
Admin & Public Dashboards

---
![JanVaani Architecture](assets/architecture.png)

## ⚙️ Tech Stack

- Python (Flask)
- Scikit-learn
- SQLite
- HTML/CSS
- Chart.js
- Browser Speech Recognition API

---

## 📈 Scalability Plan

Current prototype uses SQLite.

For national deployment:
- Replace SQLite with PostgreSQL
- Containerize using Docker
- Deploy via Cloud Infrastructure
- Integrate with state-level governance APIs
- Add multilingual NLP support

---

## 🌍 Impact

- Improves governance transparency
- Reduces administrative manual load
- Enables voice accessibility for rural citizens
- Introduces AI-driven prioritization
- Supports Digital India mission

---

## 🚀 How to Run

1. Install dependencies:
   pip install -r requirements.txt

2. Train model:
   python train_model.py

3. Run server:
   python app.py

4. Open in browser:
   http://localhost:5000