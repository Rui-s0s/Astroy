import { createSignal, createEffect } from './framework';

function App() {
  console.log(1)
  const [count, setCount] = createSignal(0);
  const [title, setTitle] = createSignal("Micro Solid");

  const container = (
    <div class="app">
      <h1>{title()}</h1>
      <button onClick={() => setCount(count() + 1)}>
        Count is: {count()}
      </button>
    </div>
  ) as HTMLElement;

  // The Magic: This effect updates the button text whenever count changes
  createEffect(() => {
    const btn = container.querySelector('button');
    if (btn) btn.innerText = `Count is: ${count()}`;
  });

  return container;
}

document.getElementById('app')?.appendChild(<App />);