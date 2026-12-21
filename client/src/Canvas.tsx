import { useEffect, useRef, type MouseEvent } from "react";
import type { Point, Shape } from "./types";

type CanvasProps = {
  tool: string;
  shapes: Shape[];
  onAddShape: (shape: Shape) => void;
  onRemoveShapes: (ids: string[]) => void;
};

const ERASER_RADIUS = 10;

function isShapeNear(shape: Shape, point: Point) {
  const reach = ERASER_RADIUS + shape.width / 2;

  if (shape.type === "stroke") {
    return shape.points.some((p) => {
      const dx = p.x - point.x;
      const dy = p.y - point.y;
      return Math.sqrt(dx * dx + dy * dy) <= reach;
    });
  }

  const left = Math.min(shape.start.x, shape.end.x);
  const right = Math.max(shape.start.x, shape.end.x);
  const top = Math.min(shape.start.y, shape.end.y);
  const bottom = Math.max(shape.start.y, shape.end.y);

  const insideOuter =
    point.x >= left - reach &&
    point.x <= right + reach &&
    point.y >= top - reach &&
    point.y <= bottom + reach;

  const insideInner =
    point.x > left + reach &&
    point.x < right - reach &&
    point.y > top + reach &&
    point.y < bottom - reach;

  return insideOuter && !insideInner;
}

function drawShape(ctx: CanvasRenderingContext2D, shape: Shape) {
  ctx.strokeStyle = shape.color;
  ctx.lineWidth = shape.width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (shape.type === "stroke") {
    ctx.beginPath();
    shape.points.forEach((point, index) => {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.stroke();
  } else {
    const x = Math.min(shape.start.x, shape.end.x);
    const y = Math.min(shape.start.y, shape.end.y);
    const width = Math.abs(shape.end.x - shape.start.x);
    const height = Math.abs(shape.end.y - shape.start.y);
    ctx.strokeRect(x, y, width, height);
  }
}

function renderAll(canvas: HTMLCanvasElement, shapes: Shape[], preview?: Shape) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  shapes.forEach((shape) => drawShape(ctx, shape));
  if (preview) {
    drawShape(ctx, preview);
  }
}

function Canvas({ tool, shapes, onAddShape, onRemoveShapes }: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const currentShape = useRef<Shape | null>(null);
  const isErasing = useRef(false);

  function getPoint(event: MouseEvent<HTMLCanvasElement>): Point {
    return { x: event.nativeEvent.offsetX, y: event.nativeEvent.offsetY };
  }

  function eraseAt(point: Point) {
    const idsToRemove = shapes
      .filter((shape) => isShapeNear(shape, point))
      .map((shape) => shape.id);
    if (idsToRemove.length > 0) {
      onRemoveShapes(idsToRemove);
    }
  }

  useEffect(() => {
    if (canvasRef.current) {
      renderAll(canvasRef.current, shapes);
    }
  }, [shapes]);

  function handleMouseDown(event: MouseEvent<HTMLCanvasElement>) {
    const point = getPoint(event);

    if (tool === "eraser") {
      isErasing.current = true;
      eraseAt(point);
      return;
    }

    if (tool === "rectangle") {
      currentShape.current = {
        type: "rectangle",
        id: crypto.randomUUID(),
        start: point,
        end: point,
        color: "black",
        width: 2,
      };
    } else {
      currentShape.current = {
        type: "stroke",
        id: crypto.randomUUID(),
        points: [point],
        color: "black",
        width: 2,
      };
    }
  }

  function handleMouseMove(event: MouseEvent<HTMLCanvasElement>) {
    const point = getPoint(event);

    if (isErasing.current) {
      eraseAt(point);
      return;
    }

    const shape = currentShape.current;
    const canvas = canvasRef.current;
    if (!shape || !canvas) return;

    if (shape.type === "stroke") {
      shape.points.push(point);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        drawShape(ctx, { ...shape, points: shape.points.slice(-2) });
      }
    } else {
      shape.end = point;
      renderAll(canvas, shapes, shape);
    }
  }

  function stopDrawing() {
    isErasing.current = false;
    const shape = currentShape.current;
    if (!shape) return;
    onAddShape(shape);
    currentShape.current = null;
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
      <p>Shapes saved: {shapes.length}</p>
    </div>
  );
}

export default Canvas;