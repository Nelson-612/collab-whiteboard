export type Point = { x: number; y: number };

export type Stroke = {
    type: "stroke";
    id: string;
    points: Point[];
    color: string;
    width: number;
};

export type Rectangle = {
    type: "rectangle";
    id: string;
    start: Point;
    end: Point;
    color: string;
    width: number;
}

export type Shape = Stroke | Rectangle;

export type Message = 
| { type: "add_shape"; shape: Shape }
| { type: "remove_shapes"; ids: string[] };