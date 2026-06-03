import os
import re
import shutil
import datetime
from typing import List, Optional
from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
import sys

# Add the directory containing this file to the Python path
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from database import Base, engine, get_db, SessionLocal
import models
import schemas

# Initialize database tables and seed defaults
Base.metadata.create_all(bind=engine)

def seed_db():
    db = SessionLocal()
    try:
        # Delete old mock/personal contacts if they exist to keep only helpline numbers
        db.query(models.Contact).filter(models.Contact.relation != "Support Center").delete(synchronize_session=False)
        db.commit()
        
        # Seed default contacts
        if db.query(models.Contact).count() == 0 or db.query(models.Contact).filter(models.Contact.relation == "Support Center").count() == 0:
            # Clear all and reseed only support contacts
            db.query(models.Contact).delete()
            contacts = [
                models.Contact(name="Women's Helpline (Govt)", phone="Dial 1091", relation="Support Center"),
                models.Contact(name="Mumbai Police Control", phone="Dial 100 / 112", relation="Support Center")
            ]
            db.add_all(contacts)
            db.commit()
            
        # Seed default reviews
        if db.query(models.Review).count() == 0:
            reviews = [
                models.Review(
                    name="Priyanka Sharma",
                    place="Maharashtra, India",
                    feedback="Walking back from the metro at 11 PM used to be terrifying. SafeHer's smart routes guide me through well-lit streets, and the active community check-ins mean someone always has my back.",
                    rating=5
                ),
                models.Review(
                    name="Kavita Rao",
                    place="Hyderabad, Telangana",
                    feedback="Working night shifts means odd commutes. The Voice-Activated Emergency Assistant makes me feel secure. I literally just say 'Help me' and my family gets my live location instantly.",
                    rating=5
                ),
                models.Review(
                    name="Riya Sen",
                    place="Manali, Himachal Pradesh",
                    feedback="I travel solo across different cities. The AI Risk Prediction Score tells me exactly which zones are safe at what hours. This isn't just an app; it's my virtual travel guardian!",
                    rating=5
                ),
                models.Review(
                    name="Aditi Verma",
                    place="Patna, Bihar",
                    feedback="We use the anonymous incident reporting to map safety concerns in our local district. It empowers vulnerable women to speak up and alerts the police to take structural action.",
                    rating=5
                )
            ]
            db.add_all(reviews)
            db.commit()
    finally:
        db.close()

seed_db()

app = FastAPI(
    title="SafeHer API Backend",
    description="Python FastAPI backend serving SafeHer women safety & social impact application",
    version="1.0.0"
)

# Enable CORS for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directories setup
BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BACKEND_DIR)

if os.environ.get("VERCEL"):
    UPLOAD_DIR = "/tmp/uploads"
else:
    UPLOAD_DIR = os.path.join(BACKEND_DIR, "uploads")

try:
    os.makedirs(UPLOAD_DIR, exist_ok=True)
except Exception as e:
    print(f"Warning: Could not create upload directory: {e}")

# Mount uploads directory to serve static file uploads
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# --- Frontend Static Routes ---
@app.get("/")
async def get_index():
    return FileResponse(os.path.join(ROOT_DIR, "index.html"))

@app.get("/styles.css")
async def get_styles():
    return FileResponse(os.path.join(ROOT_DIR, "styles.css"))

@app.get("/app.js")
async def get_app_js():
    return FileResponse(os.path.join(ROOT_DIR, "app.js"))


# --- API Endpoints: Emergency Contacts ---
@app.get("/api/contacts", response_model=List[schemas.ContactOut])
def get_contacts(db: Session = Depends(get_db)):
    return db.query(models.Contact).all()

@app.post("/api/contacts", response_model=schemas.ContactOut, status_code=status.HTTP_201_CREATED)
def create_contact(contact: schemas.ContactCreate, db: Session = Depends(get_db)):
    db_contact = models.Contact(
        name=contact.name,
        phone=contact.phone,
        relation=contact.relation
    )
    db.add(db_contact)
    db.commit()
    db.refresh(db_contact)
    return db_contact

@app.delete("/api/contacts/{contact_id}", status_code=status.HTTP_200_OK)
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    db_contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if not db_contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(db_contact)
    db.commit()
    return {"detail": "Contact deleted successfully"}


@app.get("/api/incidents", response_model=List[schemas.IncidentOut])
def get_incidents(location: Optional[str] = None, db: Session = Depends(get_db)):
    ten_minutes_ago = datetime.datetime.utcnow() - datetime.timedelta(minutes=10)
    if location:
        from sqlalchemy import or_
        return db.query(models.Incident).filter(
            or_(
                models.Incident.created_at >= ten_minutes_ago,
                models.Incident.location.like(f"%{location}%")
            )
        ).order_by(models.Incident.created_at.desc()).all()
    else:
        return db.query(models.Incident).filter(models.Incident.created_at >= ten_minutes_ago).order_by(models.Incident.created_at.desc()).all()

@app.post("/api/incidents", response_model=schemas.IncidentOut, status_code=status.HTTP_201_CREATED)
async def create_incident(
    category: str = Form(...),
    location: str = Form(...),
    details: str = Form(...),
    is_anonymous: bool = Form(True),
    evidence_file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    saved_filename = None
    if evidence_file and evidence_file.filename:
        # Save file to uploads directory with timestamp prefix
        timestamp = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
        safe_filename = f"{timestamp}_{evidence_file.filename.replace(' ', '_')}"
        file_path = os.path.join(UPLOAD_DIR, safe_filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(evidence_file.file, buffer)
        saved_filename = safe_filename

    db_incident = models.Incident(
        category=category,
        location=location,
        details=details,
        is_anonymous=is_anonymous,
        evidence_filename=saved_filename
    )
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    return db_incident


# --- API Endpoints: Counselling Bookings ---
@app.post("/api/bookings", response_model=schemas.BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(booking: schemas.BookingCreate, db: Session = Depends(get_db)):
    db_booking = models.Booking(
        name=booking.name,
        concern=booking.concern,
        preferred_date=booking.preferred_date
    )
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return db_booking


# --- API Endpoints: Testimonial Reviews ---
@app.get("/api/reviews", response_model=List[schemas.ReviewOut])
def get_reviews(db: Session = Depends(get_db)):
    return db.query(models.Review).all()

@app.post("/api/reviews", response_model=schemas.ReviewOut, status_code=status.HTTP_201_CREATED)
def create_review(review: schemas.ReviewCreate, db: Session = Depends(get_db)):
    db_review = models.Review(
        name=review.name,
        place=review.place,
        feedback=review.feedback,
        rating=review.rating
    )
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    return db_review


# --- API Endpoints: Safe Check-in ---
@app.post("/api/check-in/start", response_model=schemas.CheckInOut)
def start_checkin(checkin: schemas.CheckInStart, db: Session = Depends(get_db)):
    # Deactivate any previous active checkins
    db.query(models.CheckIn).filter(models.CheckIn.status == "active").update({"status": "completed"})
    
    db_checkin = models.CheckIn(
        destination=checkin.destination,
        duration_minutes=checkin.duration_minutes,
        passcode=checkin.passcode,
        contact_name=checkin.contact_name,
        status="active"
    )
    db.add(db_checkin)
    db.commit()
    db.refresh(db_checkin)
    return db_checkin

@app.post("/api/check-in/cancel", response_model=schemas.CheckInOut)
def cancel_checkin(data: schemas.CheckInCancel, db: Session = Depends(get_db)):
    db_checkin = db.query(models.CheckIn).filter(models.CheckIn.status == "active").first()
    if not db_checkin:
         raise HTTPException(status_code=400, detail="No active check-in found")
    
    if db_checkin.passcode != data.passcode:
        raise HTTPException(status_code=403, detail="Invalid security passcode")
        
    db_checkin.status = "completed"
    db.commit()
    db.refresh(db_checkin)
    return db_checkin


# --- API Endpoints: AI Siri Chatbot with Sentiment Engine ---
DISTRESS_REGEX = re.compile(
    r"(scared|stalk|unsafe|follow|help|danger|dark|afraid|harass|threat|emergency|run|terror|threatened|hurt|bhai)",
    re.IGNORECASE
)

@app.post("/api/chat", response_model=schemas.ChatResponse)
async def chat_with_siri(request: schemas.ChatRequest):
    user_msg = request.message
    is_distressed = bool(DISTRESS_REGEX.search(user_msg))
    
    # Check if API keys are available
    openai_key = os.environ.get("OPENAI_API_KEY")
    gemini_key = os.environ.get("GEMINI_API_KEY")
    response_text = ""
    emotion_detected = None

    if is_distressed:
        emotion_detected = "Distress Sentiments Detected / Threat Level High"
        response_text = (
            "🚨 <strong>No Problem - Be Calm</strong><br>"
            "1. Dial the national emergency helpline: <strong>112</strong> or Women helpline: <strong>1091</strong> immediately.<br>"
            "2. Click the emergency <strong>SOS panic button</strong> now to alert your contacts.<br>"
            "3. Visit nearest police station <a href=\"https://www.google.com/maps/search/?api=1&query=police+station\" target=\"_blank\" class=\"btn-primary\" style=\"display:inline-flex; align-items:center; gap:0.3rem; padding:0.3rem 0.6rem; font-size:0.75rem; border-radius:6px; text-decoration:none; margin-left:0.5rem; font-weight:800; color:white; cursor:pointer;\">Click Here</a>"
        )
        return schemas.ChatResponse(
            response=response_text,
            emotion_detected=emotion_detected,
            is_distressed=True
        )
    
    if openai_key:
        try:
            from openai import OpenAI
            print("DEBUG: Initializing OpenAI Client")
            client = OpenAI(api_key=openai_key)
            
            system_instruction = (
                "You are Siri, an empathetic and intelligent AI-powered safety voice assistant for the 'SafeHer' app. "
                "The app is focused on Women Safety & Social Impact in India. Speak in a helpful, concise and direct manner. "
                "Keep answers relatively short (under 4-5 sentences) and highly conversational."
            )
            
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": user_msg}
                ],
                max_tokens=150
            )
            response_text = response.choices[0].message.content
        except Exception as e:
            err_msg = f"Error querying OpenAI API: {str(e)}"
            print(err_msg)
            response_text = err_msg
            openai_key = None  # Fallback to Gemini if OpenAI fails

    if not openai_key and gemini_key:
        try:
            from google import genai
            print("DEBUG: Initializing new google-genai Client")
            client = genai.Client(api_key=gemini_key)
            
            system_instruction = (
                "You are Siri, an empathetic and intelligent AI-powered safety voice assistant for the 'SafeHer' app. "
                "The app is focused on Women Safety & Social Impact in India. Speak in a helpful, concise and direct manner. "
                "Keep answers relatively short (under 4-5 sentences) and highly conversational."
            )
            
            prompt = f"{system_instruction}\n\nUser says: {user_msg}"
            response = client.models.generate_content(
                model='gemini-2.0-flash',
                contents=prompt
            )
            response_text = response.text
        except Exception as e:
            # Print error to logs and return the API error directly so the user knows what failed
            err_msg = f"Error querying Gemini API: {str(e)}"
            print(err_msg)
            response_text = err_msg
            gemini_key = None
            
    if not openai_key and not gemini_key:
        # Log a warning to Vercel console logs
        print("WARNING: Neither OPENAI_API_KEY nor GEMINI_API_KEY environment variable is set.")
        
        # Local Smart Sentiment Rule Engine
        if is_distressed:
            response_text = (
                "🚨 <strong>No Problem - Be Calm</strong><br>"
                "1. Dial the national emergency helpline: <strong>112</strong> or Women helpline: <strong>1091</strong> immediately.<br>"
                "2. Click the emergency <strong>SOS panic button</strong> now to alert your contacts.<br>"
                "3. Visit nearest police station <a href=\"https://www.google.com/maps/search/?api=1&query=police+station\" target=\"_blank\" class=\"btn-primary\" style=\"display:inline-flex; align-items:center; gap:0.3rem; padding:0.3rem 0.6rem; font-size:0.75rem; border-radius:6px; text-decoration:none; margin-left:0.5rem; font-weight:800; color:white; cursor:pointer;\">Click Here</a>"
            )
        else:
            msg_lower = user_msg.lower()
            if any(h in msg_lower for h in ["hello", "hi", "namaste"]):
                response_text = "Namaste! I am Siri, your SafeHer Safety Voice Assistant. Tell me how you feel or where you are commuting to, and I will assist you!"
            elif any(l in msg_lower for l in ["legal", "rights", "law"]):
                response_text = "👩‍⚖️ <strong>Indian Legal Rights:</strong> Under IPC Section 354D, tracking or cyber-stalking a woman constitutes a criminal offense. You have the right to register complaints anonymously. Tap 'Report Incident' to log structural alerts."
            elif any(c in msg_lower for c in ["counsel", "appointment", "counselling"]):
                response_text = "🌿 <strong>Mental Counselling Desk:</strong> SafeHer has alliances with verified Indian therapists. You can easily click 'Book an Appointment' on the landing screen to log a private session."
            else:
                response_text = "I am scanning your local coordinates. Let me know if you would like me to overlay streetlights, review government scheme assistance, or test emergency voice triggers."
                
    return schemas.ChatResponse(
        response=response_text,
        emotion_detected=emotion_detected,
        is_distressed=is_distressed
    )
