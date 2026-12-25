"""
Quote Generator with History - Flask Backend
Fetches random inspirational quotes from the DummyJSON API, stores unique
quotes in a local SQLite database, and serves both the HTML UI and JSON API.
"""

from datetime import datetime
import logging
import os
import sqlite3

from flask import Flask, jsonify, render_template, request
import requests

# Configure application logging for debugging backend errors without exposing
# technical tracebacks to end users.
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
logger = logging.getLogger(__name__)

# Relative paths based on the application directory (no hardcoded absolute paths).
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE_DIR = os.path.join(BASE_DIR, "database")
DATABASE_PATH = os.path.join(DATABASE_DIR, "quotes.db")

QUOTE_API_URL = "https://dummyjson.com/quotes/random"
API_TIMEOUT_SECONDS = 10
HISTORY_LIMIT = 10

app = Flask(__name__)
app.config["JSON_SORT_KEYS"] = False


def get_db_connection():
    """Open and return a SQLite connection configured with dictionary-like rows."""
    os.makedirs(DATABASE_DIR, exist_ok=True)
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    """Ensure the database directory, SQLite file, and quotes table exist."""
    connection = None
    try:
        os.makedirs(DATABASE_DIR, exist_ok=True)
        connection = get_db_connection()
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS quotes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quote_text TEXT NOT NULL UNIQUE,
                author TEXT NOT NULL,
                fetched_at TEXT NOT NULL
            )
            """
        )
        connection.commit()
        logger.info("Database initialized successfully at %s", DATABASE_PATH)
    except sqlite3.Error:
        logger.exception("Failed to initialize the SQLite database.")
        raise
    finally:
        if connection is not None:
            connection.close()


def fetch_random_quote():
    """
    Fetch a random quote from the DummyJSON API.

    Returns:
        tuple[dict | None, str | None]: (quote_data, error_message)
        where quote_data contains 'quote_text' and 'author'.
    """
    try:
        response = requests.get(
            QUOTE_API_URL,
            timeout=API_TIMEOUT_SECONDS,
            headers={"Accept": "application/json"},
        )
        response.raise_for_status()
    except requests.exceptions.Timeout:
        logger.warning("Quote API request timed out after %s seconds.", API_TIMEOUT_SECONDS)
        return None, (
            "The quote service took too long to respond. "
            "Please try again in a moment. Your saved history is safe."
        )
    except requests.exceptions.ConnectionError:
        logger.warning("Could not connect to the Quote API.")
        return None, (
            "Unable to reach the quote service right now. "
            "Please check your internet connection and try again. Your saved history is safe."
        )
    except requests.exceptions.HTTPError as exc:
        status_code = exc.response.status_code if exc.response is not None else "unknown"
        logger.warning("Quote API returned HTTP error status: %s", status_code)
        return None, (
            "The quote service is temporarily unavailable. "
            "Please try again shortly. Your saved history is safe."
        )
    except requests.exceptions.RequestException:
        logger.exception("Unexpected error while requesting a quote from the API.")
        return None, (
            "Something went wrong while fetching a new quote. "
            "Please try again shortly. Your saved history is safe."
        )

    try:
        data = response.json()
    except ValueError:
        logger.warning("Quote API returned invalid JSON.")
        return None, (
            "Received an unreadable response from the quote service. "
            "Please try again. Your saved history is safe."
        )

    if not isinstance(data, dict):
        logger.warning("Quote API returned unexpected format: %s", type(data).__name__)
        return None, (
            "Received an unexpected format from the quote service. "
            "Please try again. Your saved history is safe."
        )

    raw_quote = data.get("quote")
    raw_author = data.get("author")

    quote_text = raw_quote.strip() if isinstance(raw_quote, str) else ""
    author = raw_author.strip() if isinstance(raw_author, str) else ""

    if not quote_text:
        logger.warning("Quote API response missing valid 'quote' text.")
        return None, (
            "The quote service returned an empty quote. "
            "Please try generating another one."
        )

    if not author:
        logger.warning("Quote API response missing valid 'author' name.")
        return None, (
            "The quote service returned incomplete author details. "
            "Please try generating another one."
        )

    return {"quote_text": quote_text, "author": author}, None


def save_quote(quote_text, author):
    """
    Save a unique quote to SQLite using INSERT OR IGNORE.

    Returns:
        dict: {
            "saved": bool,
            "is_duplicate": bool,
            "fetched_at": str | None,
            "error": str | None
        }
    """
    clean_quote = quote_text.strip() if isinstance(quote_text, str) else ""
    clean_author = author.strip() if isinstance(author, str) else ""

    if not clean_quote or not clean_author:
        return {
            "saved": False,
            "is_duplicate": False,
            "fetched_at": None,
            "error": "Quote text and author must be non-empty.",
        }

    fetched_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    connection = None

    try:
        connection = get_db_connection()
        cursor = connection.execute(
            """
            INSERT OR IGNORE INTO quotes (quote_text, author, fetched_at)
            VALUES (?, ?, ?)
            """,
            (clean_quote, clean_author, fetched_at),
        )
        connection.commit()

        if cursor.rowcount == 1:
            return {
                "saved": True,
                "is_duplicate": False,
                "fetched_at": fetched_at,
                "error": None,
            }

        # Duplicate detected: preserve the existing record and look up its timestamp.
        existing = connection.execute(
            "SELECT fetched_at FROM quotes WHERE quote_text = ?",
            (clean_quote,),
        ).fetchone()
        existing_timestamp = existing["fetched_at"] if existing else fetched_at

        return {
            "saved": False,
            "is_duplicate": True,
            "fetched_at": existing_timestamp,
            "error": None,
        }
    except sqlite3.Error:
        logger.exception("SQLite error while saving quote.")
        return {
            "saved": False,
            "is_duplicate": False,
            "fetched_at": fetched_at,
            "error": "Could not save this quote to your history right now.",
        }
    finally:
        if connection is not None:
            connection.close()


def get_recent_quotes(limit=HISTORY_LIMIT):
    """
    Retrieve the most recent saved quotes in reverse chronological order.

    Returns:
        tuple[list[dict], str | None]: (quotes_list, error_message)
    """
    connection = None
    try:
        connection = get_db_connection()
        rows = connection.execute(
            """
            SELECT id, quote_text, author, fetched_at
            FROM quotes
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

        quotes = [
            {
                "id": row["id"],
                "quote_text": row["quote_text"],
                "author": row["author"],
                "fetched_at": row["fetched_at"],
            }
            for row in rows
        ]
        return quotes, None
    except sqlite3.Error:
        logger.exception("SQLite error while loading quote history.")
        return [], "Unable to load saved quotes right now."
    finally:
        if connection is not None:
            connection.close()


# Initialize the database automatically when the application starts.
try:
    init_db()
except sqlite3.Error:
    logger.error("Application started without a working database; requests will retry.")


@app.route("/", methods=["GET"])
def index():
    """Render the main application page with the latest 10 saved quotes."""
    quotes, db_error = get_recent_quotes(HISTORY_LIMIT)
    latest_quote = quotes[0] if quotes else None
    return render_template(
        "index.html",
        quotes=quotes,
        latest_quote=latest_quote,
        db_error=db_error,
        history_limit=HISTORY_LIMIT,
    )


@app.route("/generate", methods=["GET"])
def generate():
    """Fetch a random quote from the external API, save if unique, and return JSON."""
    quote_data, api_error = fetch_random_quote()
    if api_error:
        return jsonify({"success": False, "error": api_error}), 503

    save_result = save_quote(quote_data["quote_text"], quote_data["author"])
    history, history_error = get_recent_quotes(HISTORY_LIMIT)

    response_payload = {
        "success": True,
        "quote": quote_data["quote_text"],
        "author": quote_data["author"],
        "fetched_at": save_result["fetched_at"],
        "saved": save_result["saved"],
        "is_duplicate": save_result["is_duplicate"],
        "history": history,
        "count": len(history),
    }

    warning = save_result["error"] or history_error
    if warning:
        response_payload["warning"] = warning

    return jsonify(response_payload), 200


@app.route("/history", methods=["GET"])
def history():
    """Return the last 10 saved quotes as JSON in reverse chronological order."""
    quotes, db_error = get_recent_quotes(HISTORY_LIMIT)
    if db_error:
        return jsonify({"success": False, "error": db_error}), 500

    return jsonify(
        {
            "success": True,
            "quotes": quotes,
            "count": len(quotes),
        }
    ), 200


@app.route("/clear-history", methods=["POST"])
def clear_history():
    """Delete all saved quotes after explicit user confirmation on the frontend."""
    connection = None
    try:
        connection = get_db_connection()
        connection.execute("DELETE FROM quotes")
        connection.commit()
        logger.info("Quote history cleared by user request.")
        return jsonify(
            {
                "success": True,
                "message": "Your quote history has been cleared.",
                "quotes": [],
                "count": 0,
            }
        ), 200
    except sqlite3.Error:
        logger.exception("SQLite error while clearing quote history.")
        return jsonify(
            {
                "success": False,
                "error": "Unable to clear quote history right now. Please try again.",
            }
        ), 500
    finally:
        if connection is not None:
            connection.close()


def _wants_json_response():
    """Determine whether the current request expects a JSON error response."""
    return request.path.startswith(("/generate", "/history", "/clear-history"))


@app.errorhandler(404)
def handle_not_found(_error):
    """Return a friendly 404 response instead of a raw error page."""
    if _wants_json_response():
        return jsonify({"success": False, "error": "Requested endpoint was not found."}), 404
    quotes, _ = get_recent_quotes(HISTORY_LIMIT)
    return (
        render_template(
            "index.html",
            quotes=quotes,
            latest_quote=quotes[0] if quotes else None,
            db_error="The page you requested could not be found, so we brought you back home.",
            history_limit=HISTORY_LIMIT,
        ),
        404,
    )


@app.errorhandler(500)
def handle_internal_error(_error):
    """Return a friendly 500 response without exposing stack traces."""
    logger.error("Internal server error handled gracefully for path: %s", request.path)
    if _wants_json_response():
        return (
            jsonify(
                {
                    "success": False,
                    "error": "An unexpected server error occurred. Please try again.",
                }
            ),
            500,
        )
    quotes, _ = get_recent_quotes(HISTORY_LIMIT)
    return (
        render_template(
            "index.html",
            quotes=quotes,
            latest_quote=quotes[0] if quotes else None,
            db_error="Something went wrong on the server. Please try again in a moment.",
            history_limit=HISTORY_LIMIT,
        ),
        500,
    )


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(host="127.0.0.1", port=5000, debug=debug_mode)
