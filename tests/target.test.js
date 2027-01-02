import { describe, it, expect } from "vitest";
import { target, nameSize, arrivals } from "../mods/eva-chrome/target.js";

const spaces = [
  { id: "s1", name: "api", active: false, tabs: [] },
  { id: "s2", name: "herdr-layout-eva", active: true, tabs: [{ id: "t1", name: "auto scroll" }, { id: "t2", name: "2" }] },
];
const agent = { address: "a1", focused: true, status: "working", program: { name: "Claude Code" } };

describe("target", () => {
  it("顯示目前的 space、agent、分頁名稱與狀態", () => {
    expect(target({ tab: "t1", agent: "a1" }, [agent], spaces)).toMatchObject({ name: "HERDR-LAYOUT-EVA", detail: "CLAUDE CODE / AUTO SCROLL", status: "working" });
  });

  it("停在純 shell 時不沿用上一個 agent", () => {
    const idle = { ...agent, focused: false };
    expect(target({ tab: "t1", agent: "a1" }, [idle], spaces)).toMatchObject({ name: "HERDR-LAYOUT-EVA", detail: "NO AGENT / AUTO SCROLL", status: null });
  });

  it("自動編號的分頁名稱不顯示", () => {
    expect(target({ tab: "t2" }, [agent], spaces).detail).toBe("CLAUDE CODE");
  });

  it("沒有 space 時也有字可放", () => {
    expect(target(null, [], [])).toMatchObject({ name: "NO ACTIVE SPACE", detail: "NO AGENT", status: null });
  });
});

describe("arrivals", () => {
  const at = (space, tab, agent) => target({ tab }, agent ? [{ ...agent, focused: true }] : [], spaces.map((s) => ({ ...s, active: s.id === space })));

  it("換 space 時名稱和細節都滑入", () => {
    expect(arrivals(at("s1", "t9", agent), at("s2", "t1", agent))).toEqual({ name: true, detail: true });
  });

  it("同一個 space 換 agent 或分頁，只有細節滑入", () => {
    expect(arrivals(at("s2", "t1", agent), at("s2", "t1", { ...agent, address: "a2" }))).toEqual({ name: false, detail: true });
    expect(arrivals(at("s2", "t1", agent), at("s2", "t2", agent))).toEqual({ name: false, detail: true });
  });

  it("只是狀態改變或剛載入時不滑", () => {
    expect(arrivals(at("s2", "t1", agent), at("s2", "t1", { ...agent, status: "done" }))).toBeNull();
    expect(arrivals(null, at("s2", "t1", agent))).toBeNull();
  });
});

describe("nameSize", () => {
  it("放得下就用最大字級", () => {
    expect(nameSize("API", 800)).toBe(42);
  });

  it("名稱太長先縮小，但不小於下限", () => {
    const size = nameSize("A-VERY-LONG-PROJECT-NAME-FOR-TESTING", 800);
    expect(size).toBeLessThan(42);
    expect(size).toBeGreaterThan(20);
    expect(nameSize("X".repeat(200), 800)).toBe(20);
  });

  it("漢字算全形寬", () => {
    expect(nameSize("作戦区域作戦区域", 250)).toBeLessThan(nameSize("ABCDEFGH", 250));
  });
});
