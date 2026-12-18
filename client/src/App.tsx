import { useState } from "react";
import Toolbar from "./Toolbar";
import Canvas from "./Canvas";
import type { Stroke } from "./types";

function App() {
  const [tool, setTool] = useState("pen");
  const [strokes, setStrokes] = useState<Stroke[]>([]);

  function addStroke(stroke: Stroke) {
    setStrokes([ ...strokes, stroke]);
  }

  function undo() {
    setStrokes(strokes.slice(0, -1));
  }

  function removeStrokes(ids: string []) {
    setStrokes(strokes.filter((stroke) => !ids.includes(stroke.id)));
  }

  return (
    <div>
      <h1>Online Collab Tool</h1>
      <Toolbar tool={tool} setTool={setTool} onUndo={undo} />
      <p>Current tool: {tool}</p>
      <Canvas 
      tool={tool} 
      strokes={strokes} 
      onAddStroke={addStroke}
      onRemoveStrokes = {removeStrokes} 
    />
    </div>
  );
}

export default App;