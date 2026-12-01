<div align="center">

# The Gale Archive

### Clinical AI Retrieval-Augmented Generation (RAG) Platform

*Evidence-based medical knowledge synthesis grounded in the **Gale Encyclopedia of Medicine (2nd Ed.)**, powered by a decoupled React + Framer Motion interface and a lightweight FastEmbed + FAISS + Groq REST API.*

<p>
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Flask-REST_API-000000?style=for-the-badge&logo=flask&logoColor=white" alt="Flask" />
  <img src="https://img.shields.io/badge/LangChain-0.3-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white" alt="LangChain" />
  <img src="https://img.shields.io/badge/FAISS-Vector_Search-0467DF?style=for-the-badge" alt="FAISS" />
  <img src="https://img.shields.io/badge/FastEmbed-ONNX_C++-FF6F00?style=for-the-badge" alt="FastEmbed" />
  <img src="https://img.shields.io/badge/Groq-Llama_3.3_70B-F55036?style=for-the-badge" alt="Groq API" />
  <img src="https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Utility_First-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Framer_Motion-Animations-0055FF?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Render-Cloud_Ready-46E3B7?style=for-the-badge&logo=render&logoColor=black" alt="Render" />
</p>

</div>

---

## Project Overview

**The Gale Archive** is a full-stack clinical AI assistant engineered to retrieve, synthesize, and present authoritative medical information from the *Gale Encyclopedia of Medicine*. Designed with a decoupled modern architecture, it pairs a stateless Python/Flask RAG microservice with a dark-mode editorial React frontend inspired by archival medical typography and modern interactive motion design.

### Key Features

- **Domain-Specific Clinical RAG**: Embeds and indexes the *Gale Encyclopedia of Medicine* (`CHUNK_SIZE=500`, `CHUNK_OVERLAP=50`) into a local FAISS vector store (`k=6` similarity retrieval) for grounded, context-rich clinical answers.
- **Dual-Protocol Prompt Engineering**:
  - **Conversational Bypass**: Recognizes greetings and non-clinical pleasantries immediately without polluting responses with clinical formatting or disclaimers.
  - **RAG + Verified Fallback**: Prioritizes extracted encyclopedia context first, seamlessly falling back to general medical knowledge when local context is sparse, formatted with structured headings and an ethical medical disclaimer.
- **Stateless REST API**: Clean JSON endpoints (`/api/chat`, `/api/clear`, `/api/health`) with CORS support, decoupled from presentation logic.
- **Editorial Dark-Mode Interface**: Built with Vite, React, Tailwind CSS, and Framer Motion, featuring *EB Garamond* & *Inter* typography, ambient particle/grid canvas layers, real-time clinical thought logs, heartbeat loading states, and typewriter markdown rendering.

---

## System Architecture

```text
+-------------------------------------------------------------------------------+
|                           THE GALE ARCHIVE ARCHITECTURE                       |
+-------------------------------------------------------------------------------+

  [ User Query ]
        |
        v
+---------------------------------------+
|  React Frontend (Vite + Tailwind CSS) |
|  - Header, Ambient Canvas, ChatFeed   |
|  - Framer Motion & Typewriter Render  |
|  - POST /api/chat  |  POST /api/clear |
+---------------------------------------+
        |  HTTPS / JSON (CORS Enabled)
        v
+---------------------------------------+
|   Flask REST API (backend/app/)       |
|   - Stateless JSON Request Handling   |
|   - LangChain RetrievalQA Chain       |
+---------------------------------------+
        |
        +------------------------------------+
        | 1. Query Embedding                 |
        v                                    |
+---------------------------------------+    |
|  FastEmbed (ONNX Runtime / C++)       |    |
|  - sentence-transformers/all-MiniLM   |    |
|  - Zero-PyTorch (~50MB RAM)           |    |
+---------------------------------------+    |
        |  384-dim Vector                    |
        v                                    |
+---------------------------------------+    |
|  FAISS Local Index                    |    |
|  - backend/vectorstore/db_faiss/      |    |
|  - Top-k (k=6) Context Retrieval      |    |
+---------------------------------------+    |
        |  Retrieved Clinical Chunks         |
        v                                    |
+---------------------------------------+    |
|  Groq Inference API                   |    |
|  - Model: llama-3.3-70b-versatile     |    |
|  - Clinical System Prompt + Guardrails|    |
+---------------------------------------+    |
        |                                    |
        +------------------------------------+
        |  Structured Clinical Markdown
        v
  [ Response Delivered to UI ]
```

---

## Technical Optimizations Showcase

Deploying vector-search RAG applications on constrained cloud tiers (such as **Render's 512MB RAM free/starter instances**) presents two critical failure modes: **Out-of-Memory (OOM) crashes** and **external inference DNS resolution failures**. This architecture solves both at the systems level:

| Optimization Challenge | Root Cause | Production Engineering Solution | Impact |
| :--- | :--- | :--- | :--- |
| **Memory Footprint & OOM Crashes** | Loading `PyTorch` + `sentence-transformers` + `transformers` exceeded 1.5 GB RAM during container boot, triggering immediate OOM kills on Render. | Replaced the PyTorch stack with **FastEmbed** (`ONNX Runtime` in C++), using quantized `all-MiniLM-L6-v2` embeddings with zero `torch` dependency. | Reduced embedding runtime memory from **>1.5 GB down to ~50 MB** (~97% reduction). |
| **Cloud DNS Failures (`NameResolutionError`)** | Offloading embeddings to external HuggingFace Inference APIs triggered intermittent `NameResolutionError` DNS blocks in restricted cloud container networks. | Executed **local in-process ONNX inference** via FastEmbed alongside an on-disk **FAISS** index, eliminating outbound network hops during vector retrieval. | **Zero external DNS dependency** for query vectorization & sub-10ms local retrieval. |
| **Sub-Second LLM Generation** | Standard autoregressive inference added multi-second latency on top of retrieval. | Integrated **Groq LPU Inference** (`llama-3.3-70b-versatile`) via `langchain-groq`. | Near-instantaneous clinical synthesis over retrieved chunks. |

---

## Repository Structure

```text
THE_GALE_ARCHIVE/
├── backend/
│   ├── app/
│   │   ├── common/               # Structured logging & CustomException utilities
│   │   ├── components/           # Embeddings, FAISS store, PDF loader, Groq LLM, QA retriever
│   │   ├── config/               # Path resolution & RAG hyperparameters
│   │   └── application.py        # Stateless Flask REST API entrypoint
│   ├── data/                     # Source clinical corpus (Gale Encyclopedia PDF)
│   ├── vectorstore/db_faiss/     # Pre-built FAISS index & metadata store
│   ├── requirements.txt          # Python backend dependencies
│   └── setup.py                  # Editable package configuration
├── frontend/
│   ├── src/
│   │   ├── components/           # AmbientBackground, Header, ChatInterface, InputForm
│   │   ├── App.jsx               # Main application state & API orchestration
│   │   └── index.css             # Tailwind CSS + editorial dark-mode styling
│   ├── index.html                # Google Fonts (EB Garamond & Inter)
│   ├── package.json              # Vite, React, Tailwind CSS, Framer Motion
│   └── vite.config.js
├── .env.example                  # Required environment variable template
├── .gitignore
└── README.md
```

---

## Local Setup & Installation Guide

### Prerequisites

- **Python** `3.10+`
- **Node.js** `18+` and `npm`
- A **Groq API Key** ([console.groq.com](https://console.groq.com))

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd THE_GALE_ARCHIVE
```

### 2. Configure Environment Variables

Create a `.env` file in the repository root (or inside `backend/`):

```env
GROQ_API_KEY=your_groq_api_key_here
```

### 3. Backend Setup (Flask REST API)

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
# Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt

# Start the Flask API server on http://127.0.0.1:5000
python -m app.application
```

> **Note:** The repository includes a pre-built FAISS index under `backend/vectorstore/db_faiss/`. If you wish to rebuild the index from the source PDF, run `python -m app.components.data_loader` from inside `backend/`.

### 4. Frontend Setup (Vite + React + Tailwind CSS)

Open a second terminal from the repository root:

```bash
cd frontend

# Install JavaScript dependencies
npm install

# Start the Vite development server (typically http://localhost:5173)
npm run dev
```

---

## Environment Variables Reference

| Variable | Required | Description |
| :--- | :---: | :--- |
| `GROQ_API_KEY` | **Yes** | API key used by `langchain-groq` to query `llama-3.3-70b-versatile`. |
| `PORT` | No | Optional port override for the Flask server (defaults to `5000`). |
| `CORS_ORIGINS` | No | Comma-separated allowed frontend origins (defaults to `*` in local dev / Vite localhost origins). |

---

## API Endpoints

| Method | Endpoint | Request Body | Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | `—` | `{ "status": "ok", "service": "The Gale Archive API" }` |
| `POST` | `/api/chat` | `{ "prompt": "What are the symptoms of anemia?" }` | `{ "response": "..." }` |
| `POST` | `/api/clear` | `—` | `{ "status": "cleared", "message": "Session reset successfully." }` |

---

<div align="center">
  <sub>Built for educational and clinical research exploration. Outputs are AI-generated and do not constitute professional medical advice.</sub>
</div>
