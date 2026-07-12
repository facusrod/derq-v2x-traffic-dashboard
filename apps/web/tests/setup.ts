import '@testing-library/jest-dom/vitest';

// JSDOM has no layout engine, so Recharts' ResponsiveContainer reads
// getBoundingClientRect() as 0x0 on mount and renders nothing. Give it a
// fixed, non-zero size so chart content actually mounts.
Element.prototype.getBoundingClientRect = () => ({
  width: 400,
  height: 300,
  top: 0,
  left: 0,
  bottom: 300,
  right: 400,
  x: 0,
  y: 0,
  toJSON() {},
});

class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// @ts-expect-error jsdom doesn't implement ResizeObserver
global.ResizeObserver = ResizeObserverMock;

// jsdom doesn't implement SVG text measurement, which Recharts uses to decide
// whether category-axis ticks fit and should render. Stub it to a fixed value
// so that decision is deterministic across runs instead of flaky.
// @ts-expect-error jsdom doesn't implement getComputedTextLength
SVGElement.prototype.getComputedTextLength = () => 60;

// jsdom doesn't implement matchMedia either.
window.matchMedia =
  window.matchMedia ||
  ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }));
