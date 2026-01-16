from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# Create the Engine (The Bridge to Postgres)
engine = create_engine(settings.SQLALCHEMY_DATABASE_URI, pool_pre_ping=True)

# Create the Session Factory (The Handshake)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)