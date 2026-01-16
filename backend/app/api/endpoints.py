from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.db.session import SessionLocal
from app.models import Order, OrderItem, ShopRate
from app.schemas.orders import OrderCreate, OrderResponse
from app.services.pdf_service import PDFService
import random
import string

router = APIRouter()

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def generate_short_code():
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))

# --- 1. The Calculator Endpoint ---
@router.post("/calculate-price")
async def calculate_price(
    file: UploadFile = File(...),
    color_mode: str = Form("BW"),
    side_mode: str = Form("SINGLE"),
    db: Session = Depends(get_db)
):
    # 1. Use the Service to handle file logic
    file_data = PDFService.save_and_count(file)
    
    if file_data["page_count"] == 0:
        raise HTTPException(status_code=400, detail="Could not read PDF")

    # 2. Get Price from DB (Shop ID 1)
    rate = db.query(ShopRate).filter(
        ShopRate.shop_id == 1,
        ShopRate.color_mode == color_mode,
        ShopRate.side_mode == side_mode
    ).first()

    unit_price = rate.price if rate else 2.0
    total_cost = file_data["page_count"] * unit_price

    return {
        "filename": file.filename,
        "system_filename": file_data["system_filename"], # The secret link
        "pages": file_data["page_count"],
        "rate_applied": unit_price,
        "total_cost": total_cost,
        "shop_name": "Campus Xerox Center"
    }

# --- 2. The Order Endpoint ---
@router.post("/create-order", response_model=OrderResponse)
def create_order(order_in: OrderCreate, db: Session = Depends(get_db)):
    # 1. Create Header
    db_order = Order(
        shop_id=order_in.shop_id,
        total_amount=order_in.total_amount,
        short_code=generate_short_code(),
        status="PENDING"
    )
    db.add(db_order)
    db.commit()
    db.refresh(db_order)

    # 2. Create Items
    for item in order_in.items:
        db_item = OrderItem(
            order_id=db_order.id,
            filename=item.filename,
            system_filename=item.system_filename,
            page_count=item.page_count,
            color_mode=item.color_mode,
            side_mode=item.side_mode,
            price=item.price
        )
        db.add(db_item)
    
    db.commit()
    db.refresh(db_order)
    return db_order



# --- 3. Shop Endpoints ---

@router.get("/shop/{shop_id}/orders")
def get_shop_orders(shop_id: int, db: Session = Depends(get_db)):
    """
    Fetches all PENDING orders for a specific shop.
    """
    orders = db.query(Order).filter(
        Order.shop_id == shop_id,
        Order.status == "PENDING"
    ).all()

    result = []
    for order in orders:
        for item in order.items:
            # Construct the full URL for the frontend
            # In production, this would be an S3 Presigned URL
            file_url = f"http://127.0.0.1:8000/uploads/{item.system_filename}"

            result.append({
                "order_id": order.id,
                "short_code": order.short_code,
                "created_at": order.created_at,
                "item_id": item.id,
                "original_name": item.filename,
                "system_filename": item.system_filename,
                "file_url": file_url,
                "pages": item.page_count,
                "color_mode": item.color_mode,
                "side_mode": item.side_mode,
                "total_amount": order.total_amount
            })
    
    return result

@router.patch("/order/{order_id}/complete")
def complete_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = "COMPLETED"
    db.commit()
    return {"message": "Order marked as completed"}