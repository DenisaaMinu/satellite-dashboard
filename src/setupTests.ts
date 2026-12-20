import "@testing-library/jest-dom/vitest";
import "vitest-axe/extend-expect";
import { expect } from "vitest";
import * as axeMatchers from "vitest-axe/matchers";

expect.extend(axeMatchers);

// jsdom does not implement canvas; returning null lets axe-core skip canvas probing cleanly
Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    value: () => null,
});
