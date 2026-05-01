# NEXUS Educational OS v2.1
### Founded by Vathanankbotra Dos

A cyberpunk-themed educational dashboard with Express.js backend, jQuery AJAX frontend, and curated article source links (GeeksforGeeks, W3Schools, MDN, freeCodeCamp).

---

## Project Structure

```
nexus-os/
├── server.js                  # Express backend (REST API)
├── package.json
├── data/
│   └── courses.json           # All course + lesson data
└── public/                    # Static frontend (served by Express)
    ├── index.html             # Main SPA entry point
    └── assets/
        ├── css/
        │   └── nexus.css      # Full cyberpunk stylesheet
        └── js/
            └── nexus.js       # jQuery AJAX frontend controller
```

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
npm start
# or for dev hot-reload:
npm run dev
```

### 3. Open in browser
```
http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint                  | Description                    |
|--------|---------------------------|--------------------------------|
| GET    | `/api/meta`               | Site metadata & stats          |
| GET    | `/api/domains`            | All domain categories          |
| GET    | `/api/courses`            | All courses (summary)          |
| GET    | `/api/courses?category=X` | Filter courses by category     |
| GET    | `/api/courses/:id`        | Full course detail with modules|
| GET    | `/api/search?q=X`         | Full-text search across courses|

---

## Architecture

```
Browser (jQuery AJAX)
  └─ GET /api/domains  ──────┐
  └─ GET /api/courses  ──────┤── Express Server (server.js)
  └─ GET /api/courses/:id ───┤      └── reads courses.json
  └─ GET /api/search?q= ─────┘
```

### Key Design Decisions

- **Lazy module loading**: Course module details are only fetched from `/api/courses/:id` when the user clicks "EXPLORE MODULES" — keeping initial load fast.
- **Debounced search**: Search queries are debounced 280ms and sent to `/api/search` — no local filtering, everything goes through the backend.
- **Article source links**: Each lesson item includes links to GFG, W3Schools, MDN, and freeCodeCamp rendered as colored badge-links.

---

## Source Link Brands

| Badge | Site              | Color    |
|-------|-------------------|----------|
| GFG   | GeeksforGeeks     | #2F8D46  |
| W3S   | W3Schools         | #04AA6D  |
| MDN   | MDN Web Docs      | #FF9500  |
| FCC   | freeCodeCamp      | #9D8FEF  |

---

## Extending the App

### Add a new course
Edit `data/courses.json` — add an object to the `"courses"` array following the existing schema. The frontend will automatically pick it up on next reload.

### Add a new domain
Add to `"domains"` array in `courses.json`. The filter tabs and section headers are generated dynamically from this list.

### Change port
```bash
PORT=8080 npm start
```

---

## Requirements

- Node.js 18+
- npm 8+

---

*NEXUS Educational OS — Founded by Vathanankbotra Dos*
