from flask import Flask, jsonify, request
from flask_cors import CORS
from app.components.retriever import create_qa_chain
from app.common.logger import get_logger
import os
import sys
import traceback

logger = get_logger(__name__)

app = Flask(__name__)

cors_origins_env = os.environ.get("CORS_ORIGINS", "*").strip()
cors_origins = "*" if cors_origins_env == "*" else [
    origin.strip() for origin in cors_origins_env.split(",") if origin.strip()
]

CORS(app, resources={r"/api/*": {"origins": cors_origins}})

_qa_chain = None


def get_qa_chain():
    """Lazily initialize and cache the RetrievalQA chain across requests."""
    global _qa_chain
    if _qa_chain is None:
        _qa_chain = create_qa_chain()
    return _qa_chain


@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint for monitoring and frontend readiness."""
    return jsonify({
        "status": "ok",
        "service": "The Gale Archive API",
    }), 200


@app.route("/api/chat", methods=["POST"])
def chat():
    """Accept a clinical query in JSON and return the RAG-synthesized response."""
    payload = request.get_json(silent=True) or {}
    user_input = (payload.get("prompt") or payload.get("query") or "").strip()

    if not user_input:
        return jsonify({"error": "A non-empty 'prompt' field is required."}), 400

    try:
        qa_chain = get_qa_chain()
        if qa_chain is None:
            raise RuntimeError("QA chain could not be created (LLM or vectorstore issue).")

        response = qa_chain.invoke({"query": user_input})
        result = response.get("result", "No response generated.")

        return jsonify({
            "response": result,
            "status": "success",
        }), 200

    except Exception as e:
        print("\n" + "=" * 50, file=sys.stderr)
        print("!!! CRITICAL BACKEND ERROR CAUGHT !!!", file=sys.stderr)
        print("=" * 50, file=sys.stderr)
        traceback.print_exc(file=sys.stderr)
        print("=" * 50 + "\n", file=sys.stderr, flush=True)
        logger.error(f"Chat endpoint error: {str(e)}")

        return jsonify({"error": f"Error: {str(e)}"}), 500


@app.route("/api/clear", methods=["POST", "GET"])
def clear():
    """Stateless session reset acknowledgement endpoint."""
    return jsonify({
        "status": "cleared",
        "message": "Session reset successfully.",
    }), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(
        host="0.0.0.0",
        port=port,
        debug=False,
        use_reloader=False,
    )
