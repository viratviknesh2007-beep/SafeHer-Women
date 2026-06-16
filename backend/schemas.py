from typing import Optional
from pydantic import BaseModel
from datetime import datetime

class ContactBase(BaseModel):
    name: str
    phone: str
    relation: str

class ContactCreate(ContactBase):
    pass

class ContactOut(ContactBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class BookingCreate(BaseModel):
    name: str
    concern: str
    preferred_date: str

class BookingOut(BookingCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ReviewCreate(BaseModel):
    name: str
    place: str
    feedback: str
    rating: int

class ReviewOut(ReviewCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class CheckInStart(BaseModel):
    destination: str
    duration_minutes: int
    passcode: str
    contact_name: str

class CheckInCancel(BaseModel):
    passcode: str

class CheckInOut(BaseModel):
    id: int
    destination: str
    duration_minutes: int
    contact_name: str
    status: str
    start_time: datetime

    class Config:
        from_attributes = True

class IncidentOut(BaseModel):
    id: int
    category: str
    location: str
    details: str
    is_anonymous: bool
    evidence_filename: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    emotion_detected: Optional[str] = None
    is_distressed: bool
 
