import { useEffect, useRef, type MouseEvent } from "react";
import type { Point, Stroke } from "./types";


type CanvasProps = {
    tool: string;
    strokes: Stroke[];
    onAddStroke: (stroke: Stroke) => void;
};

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

function Canvas({ tool, strokes, onAddStroke }: CanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const currentStroke = useRef<Stroke | null>(null);

    
    function getContext() {
        return canvasRef.current?.getContext("2d");
    }

    function getPoint(event: MouseEvent<HTMLCanvasElement>): Point {
        return { x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY };
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        strokes.forEach((stroke) => drawStroke(ctx, stroke));
    }, [strokes]);

    function handleMouseDown(event: MouseEvent<HTMLCanvasElement>) {
        currentStroke.current = {
            points: [getPoint(event)],
            color: tool === "eraser" ? "white" : "black",
            width: tool === "eraser" ? 20 : 2,
        };
    }

    function handleMouseMove(event: MouseEvent<HTMLCanvasElement>) {
        const stroke = currentStroke.current;
        const ctx = getContext();
        if (!stroke || !ctx) return;
        stroke.points.push(getPoint(event));
        drawStroke(ctx, { ... stroke, points: stroke.points.slice(-2) });
    }

    function stopDrawing() {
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