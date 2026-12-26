import { describe, expect, test } from "bun:test";
import {
  findInlineMathSpans,
  matchBlockMathText,
  matchInlineMathSuffix,
} from "./mathematics-markdown.ts";

describe("math delimiter recognition", () => {
  test("reads an inline formula that ends at the caret", () => {
    expect(matchInlineMathSuffix("Euler $e^{i\\pi}+1=0$")).toEqual({
      index: 6,
      raw: "$e^{i\\pi}+1=0$",
      latex: "e^{i\\pi}+1=0",
    });
  });

  test("recognizes numeric formulas and skips unpaired dollars", () => {
    const text = "$0$ and $2$ and $12.50$, then $x$";
    expect(findInlineMathSpans(text).map((span) => span.latex)).toEqual(["0", "2", "12.50", "x"]);
    expect(matchInlineMathSuffix("$2$")).toEqual({ index: 0, raw: "$2$", latex: "2" });
    expect(matchInlineMathSuffix("$12,50$")?.latex).toBe("12,50");
    expect(matchInlineMathSuffix("Price: $100")).toBeNull();
  });

  test("does not treat double dollars as inline math", () => {
    expect(findInlineMathSpans("hello $$x$$")).toEqual([]);
    expect(matchInlineMathSuffix("hello $$x$$")).toBeNull();
    expect(matchInlineMathSuffix("$$c+d$")).toBeNull();
    expect(matchInlineMathSuffix("$$c+d$$")).toBeNull();
    expect(matchBlockMathText("hello $$x$$")).toBeNull();
  });

  test("reads a display formula only when it occupies the paragraph", () => {
    expect(matchBlockMathText("$$c+d$$")).toEqual({ latex: "c+d" });
    expect(matchBlockMathText("  $$ c + d $$  ")).toEqual({ latex: "c + d" });
    expect(matchBlockMathText("$$$c$$$")).toBeNull();
    expect(matchBlockMathText("$$ $$")).toBeNull();
  });
});
