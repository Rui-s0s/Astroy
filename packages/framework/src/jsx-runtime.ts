export { jsx, jsxs } from "./index";

export namespace JSX {
    export type Element = HTMLElement;

    export interface IntrinsicElements {
        [elem: string]: any;
    }
}