// Define what an Effect function looks like
type Effect = () => void;

// Explicitly type the context array
let context: Effect[] = []; 

export function createSignal<T>(value: T): [() => T, (newValue: T) => void] {
  const subscribers = new Set<Effect>();

  const getter = () => {
    const currentEffect = context[context.length - 1];
    if (currentEffect) {
      subscribers.add(currentEffect);
    }
    return value;
  };

  const setter = (newValue: T) => {
    value = newValue;
    subscribers.forEach(fn => fn());
  };

  return [getter, setter];
}

export function createEffect(fn: Effect) {
  const execute: Effect = () => {
    context.push(execute);
    try {
      fn();
    } finally {
      context.pop();
    }
  };
  execute(); 
}