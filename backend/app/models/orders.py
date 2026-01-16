from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime
from sqlalchemy.orm import relationship
from app.db.base import Base
import datetime
import uuid

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    order_uuid = Column(String, default=lambda: str(uuid.uuid4()))
    short_code = Column(String)
    
    shop_id = Column(Integer, ForeignKey("shops.id"))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    total_amount = Column(Float)
    status = Column(String, default="PENDING")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    shop = relationship("Shop", back_populates="orders")
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(Integer, primary_key=True, index=True)
    order_id = Column(Integer, ForeignKey("orders.id"))
    
    filename = Column(String) # Display Name
    system_filename = Column(String) # File System Name
    page_count = Column(Integer)
    color_mode = Column(String)
    side_mode = Column(String)
    price = Column(Float)

    order = relationship("Order", back_populates="items")