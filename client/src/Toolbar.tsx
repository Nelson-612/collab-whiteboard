type ToolbarProps = {
    tool: string;
    setTool: (tool: string) => void;
    onUndo: () => void;
};

function Toolbar({ tool, setTool, onUndo }: ToolbarProps) {
    return (
        <div>
            <button onClick = {() =>setTool ("pen")}
                style={{fontWeight: tool === "pen" ? "bold" : "normal"}}
                >Pen</button>
            <button onClick = {() =>setTool ("rectangle")}
                style={{fontWeight: tool === "rectangle" ? "bold" : "normal"}}
                >Rectangle</button>
            <button onClick = {() =>setTool ("eraser")}
                style={{fontWeight: tool === "eraser" ? "bold" : "normal"}}
                >Eraser</button> 
            <button onClick = {onUndo}>Undo</button>
        </div>
    );
}

export default Toolbar;