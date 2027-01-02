import { describe, it, expect } from "vitest";
import { reveal, slide, easeInOut, drift, SLIDE } from "../mods/eva-agents/slide.js";

const rows = (...list) => list.map(([key, h]) => ({ key, h }));

describe("reveal", () => {
  const list = rows(["h", 30], ["a", 100], ["b", 100], ["c", 100]);

  it("已經在畫面裡就不動", () => {
    expect(reveal(list, 1, 20, 150)).toBe(20);
  });

  it("在下面就讓底邊貼齊，在上面就讓頂邊貼齊", () => {
    expect(reveal(list, 3, 0, 150)).toBe(180);
    expect(reveal(list, 1, 180, 150)).toBe(30);
  });

  it("內容變短時先夾回可捲動的範圍", () => {
    expect(reveal(list, 3, 900, 150)).toBe(180);
    expect(reveal(list, 0, 900, 999)).toBe(0);
  });
});

describe("easeInOut", () => {
  it("跟原生的 ease-in-out 取樣一致，中途接手才不會跳", () => {
    for (const [t, y] of [[0, 0], [0.2, 0.082], [0.5, 0.5], [0.8, 0.918], [1, 1]]) expect(easeInOut(t)).toBeCloseTo(y, 2);
  });
});

describe("slide", () => {
  it("每列從原本在畫面上的位置開始", () => {
    const list = rows(["a", 100], ["b", 100], ["c", 100]);
    const from = slide({ rows: list, offset: 0 }, { rows: list, offset: 150 });
    expect(Object.fromEntries(from)).toEqual({ a: 150, b: 150, c: 150 });
  });

  it("重新排序、高度改變的列也從舊位置滑過去", () => {
    const from = slide({ rows: rows(["a", 150], ["b", 100]), offset: 0 }, { rows: rows(["b", 150], ["a", 100]), offset: 0 });
    expect(Object.fromEntries(from)).toEqual({ b: 150, a: -150 });
  });

  it("新出現的列跟著捲動量走", () => {
    const from = slide({ rows: rows(["a", 100]), offset: 0 }, { rows: rows(["new", 50], ["a", 100]), offset: 40 });
    expect(from.get("new")).toBe(40);
  });

  it("滑到一半又切換，從當下的位置接著滑", () => {
    const list = rows(["a", 100], ["b", 100]);
    const prev = { rows: list, offset: 100, from: new Map([["a", 100], ["b", 100]]), at: 1000 };
    expect(slide(prev, { rows: list, offset: 100 }, 1000 + SLIDE / 2).get("a")).toBeCloseTo(50, 1);
  });
});

describe("drift", () => {
  it("還沒開始時停在起點，結束後歸零", () => {
    const from = new Map([["a", 80]]);
    expect(drift({ from, at: null }, "a", 5000)).toBe(80);
    expect(drift({ from, at: 1000 }, "a", 1000 + SLIDE)).toBe(0);
    expect(drift({ from, at: 1000 }, "gone", 1000)).toBe(0);
    expect(drift({}, "a", 0)).toBe(0);
  });
});
