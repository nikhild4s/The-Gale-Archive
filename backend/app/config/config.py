import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent

# Load .env from backend directory first, then fall back to repository root
load_dotenv(BACKEND_DIR / ".env")
load_dotenv(ROOT_DIR / ".env")

GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
DB_FAISS_PATH = str(BACKEND_DIR / "vectorstore" / "db_faiss")
DATA_PATH = str(BACKEND_DIR / "data")

CHUNK_SIZE = 500
CHUNK_OVERLAP = 50
