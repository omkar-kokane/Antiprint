from pydantic import BaseModel
from typing import Optional

class RateBase(BaseModel):
    color_mode: str
    side_mode: str
    price: float

class ShopBase(BaseModel):
    shop_name: str
    location: str

class ShopCreate(ShopBase):
    owner_id: int # We will automate this later with Auth

class ShopResponse(ShopBase):
    id: int
    rates: list[RateBase] = []

    class Config:
        from_attributes = True