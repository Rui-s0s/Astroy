declare namespace JSX {
  interface IntrinsicElements {
    // This catch-all allows any tag (div, h1, button, etc.) 
    // with any attributes (class, onClick, etc.)
    [elemName: string]: any;
  }
}