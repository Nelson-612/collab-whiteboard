from fastapi import FastAPI, WebSocket, WebSocketDisconnect

app = FastAPI()
connections: list[WebSocket] = []


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connections.append(websocket)
    print(f"A user connected. Total: {len(connections)}")

    try:
        while True:
            message = await websocket.receive_text()
            print("Received:", message)

            for connection in connections:
                if connection is not websocket:
                    await connection.send_text(message)

    except WebSocketDisconnect:
        connections.remove(websocket)
        print(f"A user disconnected. Total: {len(connections)}")