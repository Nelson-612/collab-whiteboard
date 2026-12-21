import { useState } from "react";
import Toolbar from "./Toolbar";
import Canvas from "./Canvas";
import type { Shape } from "./types";

function App() {
  const [tool, setTool] = useState("pen");
  const [shapes, setShapes] = useState<Shape[]>([]);

  function addShape(shape: Shape) {
    setShapes([...shapes, shape]);
  }

  function undo() {
    setShapes(shapes.slice(0, -1));
  }

  function removeShapes(ids: string[]) {
    setShapes(shapes.filter((shape) => !ids.includes(shape.id)));
  }

  return (
    <div>
      <h1>Online Collab Tool</h1>
      <Toolbar tool={tool} setTool={setTool} onUndo={undo} />
      <p>Current tool: {tool}</p>
      <Canvas
        tool={tool}
        shapes={shapes}
        onAddShape={addShape}
        onRemoveShapes={removeShapes}
      />
    </div>
  );
}

export default App;