# AntiPrint Project

A full-stack Print Shop Management System designed to streamline file uploads for students and order management for shop owners.

## 🏗️ Tech Stack

**Backend**
- **Language:** Python 3.10+
- **Framework:** FastAPI
- **Database:** PostgreSQL (via Docker)
- **ORM:** SQLAlchemy
- **Storage:** MinIO (S3 Compatible)

**Frontend**
- **Framework:** React 19 (Vite)
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React

**Infrastructure**
- **Docker Compose:** Orchestrates Postgres, MinIO, and PgAdmin.

---

## 🚀 Getting Started

### Prerequisites
1.  **Node.js** (v18 or higher)
2.  **Python** (v3.10 or higher)
3.  **Docker Desktop** (Running)

### 1. Start Support Services (DB & Storage)
The database and storage are containerized. Run this from the root directory:
```bash
docker-compose up -d
```
*Wait a few seconds for containers to initialize.*

### 2. Backend Setup
Navigate to the `backend` folder:
```bash
cd backend
```

Create a virtual environment (optional but recommended):
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Start the backend server:
```bash
uvicorn app.main:app --reload
```
*The API will be available at `http://127.0.0.1:8000`*

### 3. Frontend Setup
Open a new terminal and navigate to the `frontend` folder:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```
*The app will be available at `http://localhost:5173`*

---

## 📂 Project Structure

- **`backend/`**: Contains the FastAPI application, database models, and API logic.
    - `app/api/`: API route handlers.
    - `app/models/`: Database schema definitions.
- **`frontend/`**: Contains the React application.
    - `src/ShopDashboard.jsx`: The Shop Owner view (Live Queue).
    - `src/App.jsx`: The Student view (Upload & Calculate).
    - *Note: Switch between views by editing imports in `src/main.jsx`.*

## 🔒 Environment Variables
Default credentials are set in `docker-compose.yml` and the application code for development simplicity.
- **DB User:** `admin` / `secretpassword`
- **MinIO User:** `minioadmin` / `minioadmin`
