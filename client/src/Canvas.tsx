import { useEffect, useRef, type MouseEvent } from "react";
import type { Point, Stroke } from "./types";


type CanvasProps = {
    tool: string;
    strokes: Stroke[];
    onAddStroke: (stroke: Stroke) => void;
    onRemoveStrokes: (ids: string[]) => void;
};

const ERASER_RADIUS = 10;

function isStrokeNear(stroke: Stroke, point: Point) {
    return stroke.points.some((p) => {
        const dx = p.x - point.x;
        const dy = p.y - point.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance <= ERASER_RADIUS + stroke.width / 2;
    });
}

function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    stroke.points.forEach((point, index) => {
        if (index === 0) {
            ctx.moveTo(point.x, point.y);
        } else {
            ctx.lineTo(point.x, point.y);
        }
    });
    ctx.stroke();
}

function Canvas({ tool, strokes, onAddStroke, onRemoveStrokes }: CanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const currentStroke = useRef<Stroke | null>(null);
    const isErasing = useRef(false);

    
    function getContext() {
        return canvasRef.current?.getContext("2d");
    }

    function getPoint(event: MouseEvent<HTMLCanvasElement>): Point {
        return { x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY };
    }

    function eraseAt(point: Point) {
        const idsToRemove = strokes.filter((stroke) => isStrokeNear(stroke, point)).map((stroke) => stroke.id);
        if (idsToRemove.length > 0) {
            onRemoveStrokes(idsToRemove);
        }
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        strokes.forEach((stroke) => drawStroke(ctx, stroke));
    }, [strokes]);

    function handleMouseDown(event: MouseEvent<HTMLCanvasElement>) {
        const point = getPoint(event);
        if (tool === "eraser") {
            isErasing.current = true;
            eraseAt(point);
            return;
        }
        currentStroke.current = {
            id: crypto.randomUUID(),
            points: [point],
            color: "black",
            width: 2,
        };
    }

    function handleMouseMove(event: MouseEvent<HTMLCanvasElement>) {
        const point = getPoint(event);
        if (isErasing.current) {
            eraseAt(point);
            return;
        }
        const stroke = currentStroke.current;
        const ctx = getContext();
        if (!stroke || !ctx) return;
        stroke.points.push(point);
        drawStroke(ctx, { ...stroke, points: stroke.points.slice(-2) });
    }

    function stopDrawing() {
        isErasing.current = false
        const stroke = currentStroke.current;
        if (!stroke) return;
        onAddStroke(stroke);
        currentStroke.current = null;
    }

    return (
        <div>
            <canvas
                ref={canvasRef}
                width={800}
                height={500}
                style={{ background: "white", border: "1px solid #444" }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
            />
            <p>Strokes saved: {strokes.length}</p>
        </div>
    );
}

export default Canvas;