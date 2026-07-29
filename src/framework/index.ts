// ============================================================================
// 1. FINE-GRAINED REACTIVITY ENGINE
// ============================================================================
type Effect = () => void;
let activeEffect: Effect | null = null;

export interface RefObject<T> {
  current: T | null;
}

export function createSignal<T>(initialValue: T): [() => T, (newValue: T) => void] {
  let value = initialValue;
  const subscribers = new Set<Effect>();

  const getter = () => {
    if (activeEffect) {
      subscribers.add(activeEffect);
    }
    return value;
  };

  const setter = (newValue: T) => {
    if (newValue !== value) {
      value = newValue;
      subscribers.forEach(effect => effect());
    }
  };

  return [getter, setter];
}

export function createEffect(fn: Effect) {
  const execute: Effect = () => {
    activeEffect = execute;
    try {
      fn();
    } finally {
      activeEffect = null;
    }
  };
  execute();
}

export function useRef<T>(initialValue: T | null = null) {
  return { current: initialValue };
}

// ============================================================================
// 2. FLUX ARCHITECTURE (REDUX STATE STORE)
// ============================================================================
export function createStore<State, Action>(
  reducer: (state: State, action: Action) => State,
  initialState: State
) {
  const [state, setState] = createSignal<State>(initialState);

  return {
    getState: state, // This is a reactive getter!
    dispatch: (action: Action) => {
      const nextState = reducer(state(), action);
      setState(nextState);
    }
  };
}

// ============================================================================
// 3. FINE-GRAINED REACTIVE JSX RENDERING ENGINE
// ============================================================================
export function jsx(tag: string | Function, props: any): HTMLElement {
  // A. Handle Functional Components: e.g., <App />
  if (typeof tag === 'function') {
    return tag(props);
  }

  // B. Create the real DOM element
  const element = document.createElement(tag);

  // C. Apply Attributes, Event Listeners, and Reactive Binding
  Object.entries(props || {}).forEach(([name, value]) => {
    if (name === 'children') return; // Handled separately below

    if (name === 'ref') {
      if (value && typeof value === 'object') {
        (value as any).current = element;
      } else if (typeof value === 'function') {
        value(element);
      }
      return; // Skip regular attribute setting for 'ref'
    }

    if (name.startsWith('on')) {
      // Event bindings: onClick={() => ...} -> element.addEventListener('click', ...)
      const eventName = name.toLowerCase().substring(2);
      element.addEventListener(eventName, value as any);
    } else if (typeof value === 'function') {
      // Reactive attribute: if value is a function/getter, make it reactive!import { jsx } from './framework';
      createEffect(() => {
        const attrVal = (value as Function)();
        if (name in element) {
          (element as any)[name] = attrVal;
        } else if (attrVal === false || attrVal === null || attrVal === undefined) {
          element.removeAttribute(name);
        } else {
          element.setAttribute(name, String(attrVal));
        }
      });
    } else {
      // Static attribute
      if (name in element) {
        (element as any)[name] = value;
      } else {
        element.setAttribute(name, value as any);
      }
    }
  });

  // D. Process Children with Reactive Binding
  const childrenProp = props?.children;
  if (childrenProp !== undefined && childrenProp !== null) {
    const children = Array.isArray(childrenProp) ? childrenProp : [childrenProp];

    children.forEach(child => {
      if (child === undefined || child === null) return;

      if (typeof child === 'function') {
        // Dynamic/Reactive child placeholder
        const placeholder = document.createTextNode('');
        element.appendChild(placeholder);

        // Track an array of active nodes instead of just a single node
        let currentNodes: Node[] = [];

        createEffect(() => {
          const result = child();
          
          // Normalize the result into a flat array of valid Nodes or Text Nodes
          const rawItems = Array.isArray(result) ? result : [result];
          const newNodes: Node[] = [];

          rawItems.forEach(item => {
            if (item instanceof Node) {
              newNodes.push(item);
            } else if (item !== null && item !== undefined && item !== false) {
              newNodes.push(document.createTextNode(String(item)));
            }
          });

          // 1. Remove old nodes from the DOM
          currentNodes.forEach(node => {
            if (node.parentNode === element) {
              element.removeChild(node);
            }
          });

          // 2. Insert new nodes right before the placeholder
          newNodes.forEach(node => {
            element.insertBefore(node, placeholder);
          });

          // 3. Update our reference tracker
          currentNodes = newNodes;
        });
      } else if (child instanceof Node) {
        element.appendChild(child);
      } else {
        element.appendChild(document.createTextNode(String(child)));
      }
    });
  }

  return element;
}

export const jsxs = jsx; // Required for modern JSX compiles
