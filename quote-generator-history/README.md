# Quote Generator with History

A clean, responsive full-stack web application built with **Python (Flask)**, **SQLite**, **HTML5**, **CSS3**, and **vanilla JavaScript**. It fetches random inspirational quotes from the DummyJSON API through the Flask backend, saves every unique quote locally in SQLite, displays the last 10 quotes in reverse chronological order, and handles API errors gracefully without crashing.

---

## Features

- **Random Quote Generation**: Fetches inspirational quotes from `https://dummyjson.com/quotes/random` strictly via the Flask backend.
- **Persistent SQLite History**: Automatically creates the `database/` folder and `quotes.db` on startup and preserves all saved quotes across restarts.
- **Duplicate Prevention**: Uses a `UNIQUE` constraint on `quote_text` together with `INSERT OR IGNORE` so duplicate quotes are never saved twice.
- **Recent 10 Quotes View**: Displays up to the 10 most recent unique quotes (newest first) with author name and timestamp.
- **Graceful Error Handling**: Handles timeouts, connection failures, HTTP errors, invalid JSON, and unexpected formats with friendly user-facing messages while keeping saved history intact.
- **Copy to Clipboard**: One-click copy for both the featured quote and any quote in the history list, complete with instant feedback.
- **Optional Clear History**: Includes a confirmation modal before clearing saved quotes via `POST /clear-history`.
- **Responsive & Accessible UI**: Works smoothly on desktop, laptop, tablet, and mobile screens with keyboard navigation, semantic HTML, and zero horizontal scrolling.

---

## Technology Stack

- **Backend**: Python 3.10+, Flask, `requests`, `sqlite3`, `datetime`, `os`
- **Database**: SQLite (`database/quotes.db`)
- **Frontend**: HTML5, Jinja2 templates, CSS3, Vanilla JavaScript (Fetch API)
- **External API**: [DummyJSON Random Quotes API](https://dummyjson.com/quotes/random)

---

## Folder Structure

```text
quote-generator-history/
├── app.py
├── requirements.txt
├── README.md
├── .gitignore
├── database/
│   └── quotes.db          # Created automatically on startup (ignored by Git)
├── templates/
│   └── index.html
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
└── screenshots/
    └── screenshot.png
```

---

## Prerequisites

- **Python 3.10 or higher** installed on your computer.
  Check your version in PowerShell or Command Prompt:
  ```powershell
  python --version
  ```
- **Internet connection** to fetch random quotes from DummyJSON.

---

## Installation & Setup (Windows)

1. **Open the project directory**:
   ```powershell
   cd quote-generator-history
   ```

2. **Create a virtual environment**:
   ```powershell
   python -m venv venv
   ```

3. **Activate the virtual environment**:
   - **PowerShell**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Command Prompt (cmd)**:
     ```cmd
     venv\Scripts\activate.bat
     ```

4. **Install dependencies**:
   ```powershell
   pip install -r requirements.txt
   ```

5. **Run the Flask application**:
   ```powershell
   python app.py
   ```

6. **Open the app in your browser**:
   Visit: [http://127.0.0.1:5000](http://127.0.0.1:5000)

> **Optional debug mode**: Set `FLASK_DEBUG=true` before running `python app.py` if you want auto-reload during development.

---

## How It Works

### Backend Routes (`app.py`)

| Method | Endpoint         | Purpose |
| ------ | ---------------- | ------- |
| `GET`  | `/`              | Renders the main page with the last 10 saved quotes from SQLite. |
| `GET`  | `/generate`      | Calls `fetch_random_quote()`, saves if unique via `save_quote()`, and returns JSON with quote, author, timestamp, save status, and refreshed history. |
| `GET`  | `/history`       | Returns the last 10 saved quotes as JSON in reverse chronological order. |
| `POST` | `/clear-history` | Clears all saved quotes after confirmation in the UI. |

### External Quote API

The Flask backend sends a `GET` request to:

```text
https://dummyjson.com/quotes/random
```

with a **10-second timeout**. The browser never calls the external API directly.

### SQLite Database Schema

The database is stored at `database/quotes.db` and initialized automatically when the app starts:

```sql
CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote_text TEXT NOT NULL UNIQUE,
    author TEXT NOT NULL,
    fetched_at TEXT NOT NULL
);
```

### Duplicate Prevention

1. `quote_text` has a `UNIQUE` constraint at the database level.
2. `save_quote()` executes a parameterized `INSERT OR IGNORE INTO quotes (quote_text, author, fetched_at) VALUES (?, ?, ?)`.
3. Checking `cursor.rowcount == 1` confirms whether the quote was newly saved or already existed.
4. When a duplicate is fetched, the existing history record and timestamp remain unchanged and a friendly notice is shown.

### API Failure Handling

- Timeouts, connection errors, non-2xx HTTP status codes, invalid JSON, missing fields, and unexpected payload shapes are caught in `fetch_random_quote()`.
- Technical details are logged server-side for debugging.
- The frontend displays a friendly dismissible alert banner while keeping the current quote and saved history fully accessible.
- No Python tracebacks are ever shown to the user.

---

## Testing

1. **Homepage load**: Open `http://127.0.0.1:5000` and confirm the UI loads with no console errors.
2. **Generate quotes**: Click **Generate New Quote** several times and verify each quote, author, and timestamp appear in both the main card and the **Recent History** section.
3. **10-quote limit**: Generate more than 10 unique quotes and confirm only the 10 newest appear in the history section.
4. **Duplicate prevention**: Confirm inserting the same `quote_text` twice via `save_quote()` keeps only one row in `database/quotes.db`.
5. **Persistence across restarts**: Stop Flask (`Ctrl+C`), run `python app.py` again, refresh the page, and confirm previous quotes are still displayed.
6. **API failure handling**: Temporarily disconnect from the internet (or mock a request failure) and click **Generate New Quote**. Confirm a friendly error banner appears and existing history remains visible.
7. **Copy quote**: Click **Copy Quote** (and a history card's copy icon) and verify the quote and author are copied to the clipboard.

---

## Screenshot

Place your captured screenshot at `screenshots/screenshot.png` and it will render below:

![Quote Generator with History Screenshot](screenshots/screenshot.png)

*(Open `http://127.0.0.1:5000` in your browser, press `Win + Shift + S` to capture the window, and save the image as `screenshots/screenshot.png`.)*

---

## GitHub Submission

To publish this project to a public GitHub repository named `quote-generator-history`:

1. Initialize Git (if not already initialized) and commit your files:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: Quote Generator with History"
   ```

2. Create a public repository named `quote-generator-history` on GitHub (or with GitHub CLI: `gh repo create quote-generator-history --public --source=. --remote=origin --push`).

3. Push your code (if you created the repository manually):
   ```powershell
   git branch -M main
   git remote add origin https://github.com/<your-username>/quote-generator-history.git
   git push -u origin main
   ```

---

## License

This project is created for educational and internship submission purposes.
