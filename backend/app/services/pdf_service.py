import PyPDF2
from fastapi import UploadFile
import shutil
import uuid
import os

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class PDFService:
    @staticmethod
    def save_and_count(file: UploadFile) -> dict:
        """
        Saves the file to disk and counts pages.
        Returns: { "system_filename": str, "page_count": int }
        """
        # 1. Generate unique name
        unique_name = f"{uuid.uuid4()}.pdf"
        file_path = os.path.join(UPLOAD_DIR, unique_name)

        # 2. Save to Disk
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # 3. Count Pages
        try:
            with open(file_path, "rb") as f:
                reader = PyPDF2.PdfReader(f)
                count = len(reader.pages)
        except Exception:
            count = 0 # Handle error gracefully

        return {
            "system_filename": unique_name,
            "page_count": count
        }