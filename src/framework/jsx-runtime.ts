export function jsx(tag: string | Function, props: any) {
  // 1. Handle Components (like <App />)
  if (typeof tag === 'function') {
    return tag(props); 
  }

  // 2. Create the real DOM element
  const element = document.createElement(tag);

  // 3. Process Props
  Object.entries(props || {}).forEach(([name, value]) => {
    if (name === 'children') {
      // Ensure children is always an array
      const children = Array.isArray(value) ? value : [value];
      
      children.forEach(child => {
        if (child === undefined || child === null) return;

        if (typeof child === 'string' || typeof child === 'number') {
          element.appendChild(document.createTextNode(String(child)));
        } else if (child instanceof Node) {
          element.appendChild(child);
        } else {
          console.error("Invalid child type:", child);
        }
      });
    } else if (name.startsWith('on')) {
      const eventName = name.toLowerCase().substring(2);
      element.addEventListener(eventName, value as any);
    } else {
      element.setAttribute(name, value as any);
    }
  });

  // 4. CRITICAL: Always return the element!
  return element;
}


export const jsxs = jsx; // Required for modern JSX transforms