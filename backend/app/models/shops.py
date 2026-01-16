from sqlalchemy import Column, Integer, String, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.db.base import Base

class Shop(Base):
    __tablename__ = "shops"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    shop_name = Column(String)
    location = Column(String)
    
    owner = relationship("User", back_populates="shop")
    rates = relationship("ShopRate", back_populates="shop")
    orders = relationship("Order", back_populates="shop")

class ShopRate(Base):
    __tablename__ = "shop_rates"

    id = Column(Integer, primary_key=True, index=True)
    shop_id = Column(Integer, ForeignKey("shops.id"))
    color_mode = Column(String) 
    side_mode = Column(String)
    price = Column(Float)

    shop = relationship("Shop", back_populates="rates")