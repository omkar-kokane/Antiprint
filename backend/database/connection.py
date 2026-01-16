from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. The Connection URL
# For SQLite, it's just a file path.
SQLALCHEMY_DATABASE_URL = "sqlite:///./antiprint.db"

# 2. Create the Engine (The Bridge)
# connect_args is needed only for SQLite
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# 3. Create the Session (The Handshake)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. The Base Class (The Blueprint)
Base = declarative_base()

# 5. Dependency (To get a DB session in API endpoints)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()