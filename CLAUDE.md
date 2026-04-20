# My App

## Tech Stack
- Backend: Node.js 22, Express.js
- Frontend: Plain HTML, CSS, vanilla JavaScript (no frameworks)
- Data: JSON file at ./data/records.json
- Port: 3000

## Commands
- Start server: node server.js
- Install dependencies: npm install  # installs Express.js

## Architecture
- server.js: Express server and API routes
- public/: Static files (index.html, style.css, app.js)
- data/: JSON data storage

## Conventions
- Use ES modules (import/export), not require()
- API routes return JSON: { data, error } shape
- Never expose stack traces to the client
- CSS: mobile-first, no frameworks

## Data Model
// Paste your data model here

- { id: uuid, text: string, completed: boolean, createdAt: ISO string }

## UI components
- Navbar with app title
- Form at the top: text input + submit button
- Task list: one card per task with checkbox and delete button
- Empty state message when list is empty

## Constraints
- No CSS framework, write plain CSS
- Mobile-responsive: stack columns vertically on small screens
- Create the /data directory and seed with 2 sample records on first run
