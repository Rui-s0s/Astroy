// 1. Teach TypeScript that any CSS file import is valid globally
declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}

// 2. Teach TypeScript about your custom JSX elements (<div />, <button />, etc.)
declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}