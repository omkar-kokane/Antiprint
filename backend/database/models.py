from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float, DateTime
from sqlalchemy.orm import relationship
from .connection import Base
import datetime
import uuid



# 1. User Table (Students & Shop Owners)
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String) # In real app, hash this!
    is_shop_owner = Column(Boolean, default=False)
    
    # Relationships
    shop = relationship("Shop", back_populates="owner", uselist=False)

# 2. Shop Table
class Shop(Base):
    __tablename__ = "shops"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    shop_name = Column(String)
    location = Column(String)
    
    owner = relationship("User", back_populates="shop")
    rates = relationship("ShopRate", back_populates="shop")

# 3. Rate Card (The Matrix)
class ShopRate(Base):
    __tablename__ = "shop_rates"

    id = Column(Integer, primary_key=True, index=True)
    shop_id = Column(Integer, ForeignKey("shops.id"))
    
    # e.g., 'BW', 'COLOR'
    color_mode = Column(String) 
    # e.g., 'SINGLE', 'DUPLEX'
    side_mode = Column(String)
    # Price per page for this combo
    price = Column(Float)

    shop = relationship("Shop", back_populates="rates")



# 4. The Order Header
class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_uuid = Column(String, default=lambda: str(uuid.uuid4())) # Unique ID
    short_code = Column(String) # e.g., "AF-99" for pickup
    
    shop_id = Column(Integer, ForeignKey("shops.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True) # Nullable for now
    
    total_amount = Column(Float)
    status = Column(String, default="PENDING") # PENDING, PAID, PRINTED
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    items = relationship("OrderItem", back_populates="order")

# 5. The Order Details (Line Items)
class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    
    filename = Column(String)
    page_count = Column(Integer)
    color_mode = Column(String) # Snapshot of settings at time of order
    side_mode = Column(String)
    price = Column(Float)       # Snapshot of price at time of order

    order = relationship("Order", back_populates="items")

    