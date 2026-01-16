# New seed.py - Fixed Imports
import sys
import os

# 1. Add the current folder to Python path so we can import 'app'
sys.path.append(os.getcwd())

from app.db.session import SessionLocal
from app.models.users import User
from app.models.shops import Shop, ShopRate

# We removed the security import because we haven't built it yet.

def seed_data():
    db = SessionLocal()

    # 1. Check if we already have data
    if db.query(User).filter(User.email == "ramesh@xerox.com").first():
        print("Data already exists. Skipping seed.")
        return

    print("🌱 Seeding PostgreSQL data...")

    # 2. Create a Shop Owner
    owner = User(
        full_name="Ramesh Owner",
        email="ramesh@xerox.com",
        hashed_password="secretpassword", # Plain text for now
        is_shop_owner=True
    )
    db.add(owner)
    db.commit()
    db.refresh(owner)

    # 3. Create the Shop
    shop = Shop(
        owner_id=owner.id,
        shop_name="Campus Xerox Center",
        location="Main Building, Ground Floor"
    )
    db.add(shop)
    db.commit()
    db.refresh(shop)

    # 4. Create the Rate Card
    rate1 = ShopRate(
        shop_id=shop.id,
        color_mode="BW",
        side_mode="SINGLE",
        price=2.0
    )
    rate2 = ShopRate(
        shop_id=shop.id,
        color_mode="COLOR",
        side_mode="SINGLE",
        price=10.0
    )
    
    db.add_all([rate1, rate2])
    db.commit()

    print(f"✅ Shop '{shop.shop_name}' created in PostgreSQL!")
    db.close()

if __name__ == "__main__":
    seed_data()