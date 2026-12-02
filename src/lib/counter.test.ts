import { describe, expect, it } from "vitest";
import { incrementCounter, resetCounter } from "./counter";

describe("counter helpers", () => {
  it("increments by 1 by default", () => {
    expect(incrementCounter(0)).toBe(1);
    expect(incrementCounter(4)).toBe(5);
  });

  it("supports custom step increments", () => {
    expect(incrementCounter(2, 3)).toBe(5);
  });

  it("resets to zero", () => {
    expect(resetCounter()).toBe(0);
  });
});
