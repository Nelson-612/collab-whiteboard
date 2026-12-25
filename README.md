# Collab Whiteboard

A real-time collaborative whiteboard built with React, TypeScript, Python, and WebSockets. Multiple users will be able to draw on the same board at the same time and see each other's changes instantly.

> 🚧 **Work in progress.** The single-user whiteboard and the WebSocket server are working. Connecting the two for live multi-user sync is in progress.

## Features

**Done**

- Freehand drawing with a pen tool
- Rectangle tool with a live preview while dragging (works in any direction)
- Eraser that removes whole shapes (strokes or rectangle borders) instead of painting over them
- Undo for the most recent shape
- Toolbar that highlights the selected tool
- Python WebSocket server (FastAPI) that broadcasts messages from one client to all other connected clients

**In progress / planned**

- Live sync of shapes between browsers
- Saving boards to a database and shareable board links
- Live cursors and a "who's here" list
- Handling conflicts and reconnects
- Scaling across multiple server instances with Redis pub/sub
- Tests, CI, and deployment

## Tech Stack

| Area | Tools |
| --- | --- |
| Frontend | React, TypeScript, Vite, HTML Canvas |
| Backend | Python, FastAPI, WebSockets, Uvicorn |
| Planned | Postgres, Redis, Docker, GitHub Actions |

## How It Works

**Shapes are stored as data.** Every item on the board is a `Shape` object with a unique id, rather than pixels painted onto the canvas. A shape is either a stroke (a list of points) or a rectangle (a start and end corner):

```ts
type Shape = Stroke | Rectangle;
```

The canvas is redrawn from this list whenever it changes. Storing shapes as data is what makes undo, the eraser, and real-time sync possible: undo removes the last shape, the eraser removes shapes by id, and sync sends shape objects between users.

**State lives in one place.** The `App` component owns the current tool and the list of shapes, and passes them down to `Toolbar` and `Canvas` as props. Child components report changes back up through callback props like `onAddShape`, `onRemoveShapes`, and `onUndo`.

**The server broadcasts.** Each browser keeps an open WebSocket connection to the FastAPI server at `/ws`. The server tracks every active connection, and when it receives a message from one client, it forwards it to every other connected client. It uses `async`/`await`, so a single server process can serve many connections at once.

```
Browser A ──┐
            ├──► FastAPI WebSocket server ──► forwards to all other clients
Browser B ──┘
```

## Project Structure

```
collab-whiteboard/
├── client/                 # React frontend
│   └── src/
│       ├── App.tsx         # Holds app state (tool, shapes)
│       ├── Toolbar.tsx     # Tool buttons and undo
│       ├── Canvas.tsx      # Drawing, previews, erasing
│       └── types.ts        # Shape types shared across components
├── server/                 # Python WebSocket server
│   ├── main.py             # Accepts connections and broadcasts messages
│   └── requirements.txt    # Python dependencies
└── docker-compose.yml      # Postgres and Redis (for upcoming milestones)
```

## Getting Started

**Prerequisites:** Node.js (LTS) with npm, and Python 3.10 or newer.

Clone the repo:

```bash
git clone https://github.com/Nelson-612/collab-whiteboard.git
cd collab-whiteboard
```

Start the server (runs on `ws://localhost:8080/ws`):

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
fastapi dev main.py --port 8080
```

In a second terminal, start the frontend (runs on `http://localhost:5173`):

```bash
cd client
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

## Roadmap

- [x] **Milestone 1:** Single-user canvas with pen, rectangle, eraser, and undo
- [ ] **Milestone 2:** Real-time sync between users over WebSockets *(server done, client connection in progress)*
- [ ] **Milestone 3:** Persistence with Postgres and shareable board links
- [ ] **Milestone 4:** Presence (live cursors, online users)
- [ ] **Milestone 5:** Conflict handling and reconnects
- [ ] **Milestone 6:** Horizontal scaling with Redis pub/sub and load testing
- [ ] **Milestone 7:** Tests, CI, and deployment
