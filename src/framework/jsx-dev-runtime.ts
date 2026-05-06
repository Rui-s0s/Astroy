import { jsx } from './jsx-runtime';

// Vite in dev mode requires jsxDEV specifically
export function jsxDEV(tag: any, props: any, key: any, isStatic: boolean, source: any, self: any) {
  return jsx(tag, props);
}