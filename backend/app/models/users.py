from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.orm import relationship
from app.db.base import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String) # Renamed from 'password' to be explicit
    is_shop_owner = Column(Boolean, default=False)
    
    # Relationships
    shop = relationship("Shop", back_populates="owner", uselist=False)
    orders = relationship("Order", back_populates="user")