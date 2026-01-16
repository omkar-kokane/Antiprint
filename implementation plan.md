# Anti-Print: Project Implementation Plan

**Project Goal:** A Vertical SaaS for print shops to enable prepaid orders, automated page counting, and a "No Download" printing workflow.
**Developer:** Omkar Kokane
**Tech Stack:**
* **Backend:** Python (FastAPI)
* **Frontend:** React (Vite)
* **Database:** PostgreSQL
* **ORM:** SQLAlchemy
* **Architecture:** Monorepo (Client-Server decoupled)

---

## 📂 1. Project Initialization (Phase 0)
*Goal: Establish the professional environment and connectivity.*
- [ *] **Git Setup:** Initialize repository and `.gitignore`.
- [ *] **Folder Structure:** Create `backend/` and `frontend/` directories.
- [ *] **Backend Environment:** Setup Python `venv`, install `fastapi`, `uvicorn`.
- [ *] **Frontend Environment:** Initialize Vite project, install `axios`.
- [ *] **The "Handshake":** Create a simple API (`GET /`) and display response on React to prove connection.

## 🧮 2. The Core Logic & "Calculator" (Phase 1)
*Goal: Upload a file and get the page count/price without a DB.*
- [ *] **File Upload API:** Create `POST /upload` endpoint using `python-multipart`.
- [ *] **Page Counting:** Implement `PyPDF2` logic to count pages from binary stream.
- [ *] **Student UI:** Create a "Drag & Drop" file zone in React.
- [ *] **Result Display:** Show the filename and page count on the UI after upload.

## 💾 3. The Data Layer (Phase 2)
*Goal: Implement the Schema (Users, Shops, Rates).*
- [ *] **DB Setup:** Install PostgreSQL and create the `antiprint` database.
*we have shifted on the SQLite
- [ ] **Models (SQLAlchemy):** Implement the core tables:
    - [ ] `Users` & `Shops`
    - [ ] `Shop_Rates` (The Pricing Matrix)
- [ ] **Seeding:** Write a script to insert 1 Dummy Shop and its Rate Card (e.g., BW A4 = 2rs, Color A4 = 10rs).
- [ ] **Pricing Engine:** Connect the "Calculator" from Phase 1 to the DB to fetch real prices based on user selection (Color/BW).

## 🛒 4. Order & Cart System (Phase 3)
*Goal: Convert a calculated file into a pending order.*
- [ ] **Models:** Implement `Orders` and `Order_Items` tables.
- [ ] **Cart State:** Manage the cart in React (add/remove files).
- [ ] **Checkout API:** Create `POST /order` to save the transaction with a `PENDING` status.
- [ ] **Unique Code:** Generate the Short Code (e.g., "AF-99") upon success.

## 🖨️ 5. The Shop Dashboard - "No Download" (Phase 4)
*Goal: The Shop Owner interface.*
- [ ] **Shop Login:** Simple authentication for the shop owner.
- [ ] **Order Queue:** `GET /shop/{id}/orders` to list pending prints.
- [ ] **PDF Viewer:** Integrate `react-pdf` to render the file in-browser (preventing download).
- [ ] **Magic Print Button:** Trigger `window.print()` from the specific order view.
- [ ] **Status Update:** `PATCH /order/{id}` to mark as "Ready".

## 💰 6. Financial Ledger & Payments (Phase 5)
*Goal: The "Bank Vault" logic.*
- [ ] **Ledger Model:** Implement `Shop_Wallet_Ledger` table.
- [ ] **Ledger Logic:** Write the function that runs *after* every successful order to credit the shop.
- [ ] **Razorpay Integration:**
    - [ ] Create Order in Razorpay.
    - [ ] Verify Signature.
    - [ ] Update DB status to `PAID`.

---

## 🏗️ Reference: Folder Structure
```text
/anti-print
│
├── IMPLEMENTATION_PLAN.md
├── /backend
│   ├── /app
│   │   ├── /models      # database.py, models.py
│   │   ├── /routers     # upload.py, orders.py
│   │   ├── /core        # config.py
│   │   └── main.py
│   ├── requirements.txt
│   └── /uploads         # Temp storage
│
└── /frontend
    ├── /src
    │   ├── /components  # FileUpload.jsx, Cart.jsx
    │   ├── /pages       # StudentHome.jsx, ShopDashboard.jsx
    │   └── App.jsx
    └── package.json







    

    ----new structure ----------


    /backend
├── /app
│   ├── /api        # Routes (endpoints)
│   ├── /core       # Config (settings, security)
│   ├── /db         # Database connection
│   ├── /models     # SQL Tables
│   ├── /schemas    # Pydantic Models (Validation)
│   ├── /services   # Business Logic (PDF counting)
│   └── __init__.py
├── requirements.txt
├── venv
└── ... (old files we haven't moved yet)