import datetime
from sqlalchemy import Boolean, Column, DateTime, Integer, String
from database import Base

class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, nullable=False)
    location = Column(String, nullable=False)
    details = Column(String, nullable=False)
    is_anonymous = Column(Boolean, default=True)
    evidence_filename = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Contact(Base):
    __tablename__ = "contacts"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    relation = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    concern = Column(String, nullable=False)
    preferred_date = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    place = Column(String, nullable=False)
    feedback = Column(String, nullable=False)
    rating = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class CheckIn(Base):
    __tablename__ = "checkins"

    id = Column(Integer, primary_key=True, index=True)
    destination = Column(String, nullable=False)
    duration_minutes = Column(Integer, nullable=False)
    passcode = Column(String, nullable=False)
    contact_name = Column(String, nullable=False)
    status = Column(String, default="active")  # active, completed, alarm
    start_time = Column(DateTime, default=datetime.datetime.utcnow)
 
