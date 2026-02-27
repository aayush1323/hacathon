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
## 🇮🇳 Inclusive Access Strategy (India-Focused Design)

JanVaani is designed specifically for Indian governance realities, where a significant portion of the population may be digitally illiterate or lack smartphone access.

To ensure inclusivity, JanVaani follows a multi-channel grievance intake strategy:

### 🏢 1. Operator-Assisted Call Center Model (Prototype Implementation)

In the current prototype:

- Citizens can call a dedicated grievance number.
- A trained operator records the complaint into the JanVaani system.
- The AI engine automatically:
  - Classifies the complaint
  - Detects urgency level
  - Routes it to the appropriate department
  - Generates a tracking ID

This model is highly practical for:
- Panchayat-level deployment
- District grievance cells
- Government helpline integration
- Rural call centers

This ensures accessibility for:
- Digitally illiterate citizens
- Elderly populations
- Rural communities

---

### 📞 2. Future: Indian Telecom IVR Integration (Scalable Roadmap)

For future national-scale deployment, JanVaani is designed to integrate with Indian telephony platforms such as:

- Exotel
- Government IVR systems
- State grievance helplines

Planned workflow:
- Citizen dials toll-free number
- Speaks complaint
- Speech-to-text engine processes complaint
- AI system classifies and generates tracking ID
- SMS confirmation sent to citizen

This enables fully automated, voice-driven grievance registration.

---

## 🌐 Multilingual AI Support 

India is linguistically diverse. JanVaani is being enhanced to support:

- English
- Hindi
- Regional language expansion (future)
- Multilingual NLP training

This ensures inclusivity across states and rural regions.

---

## 🏛 Deployment Model for India

JanVaani can be deployed in a hierarchical governance structure:

Village / Ward Level  
        ↓  
Block / District Dashboard  
        ↓  
State Monitoring System  
        ↓  
National Transparency Dashboard  

This enables real-time monitoring, analytics, and data-driven governance at all administrative levels.
