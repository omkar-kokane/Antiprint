from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# Shared properties
class OrderItemBase(BaseModel):
    filename: str
    system_filename: str # The secret link to the file
    page_count: int
    color_mode: str
    side_mode: str
    price: float

# Properties to receive via API on creation
class OrderCreate(BaseModel):
    shop_id: int
    items: List[OrderItemBase]
    total_amount: float

# Properties to return to client (reading)
class OrderResponse(BaseModel):
    id: int
    short_code: str
    status: str
    total_amount: float
    created_at: datetime
    items: List[OrderItemBase]

    class Config:
        from_attributes = True # Allows Pydantic to read SQLAlchemy models