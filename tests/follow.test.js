import { describe, it, expect } from "vitest";
import { follow } from "../mods/eva-agents/follow.js";

const header = { ids: [], section: null };
const card = (id, section, ...subs) => ({ ids: [id, ...subs], section });

describe("follow", () => {
  it("切換 agent 時捲到它的卡片，區段標題也算一格", () => {
    const rows = [header, card("a", "working"), header, card("b", "idle")];
    const first = follow(null, rows, "a");
    expect(first).toMatchObject({ at: 1, reveal: true });
    expect(follow(first.key, rows, "b")).toMatchObject({ at: 3, reveal: true });
  });

  it("別的 agent 重新排序時不捲動，免得打斷手動捲動", () => {
    const { key } = follow(null, [header, card("a", "idle"), card("b", "idle")], "a");
    const next = follow(key, [header, card("b", "working"), header, card("a", "idle")], "a");
    expect(next).toMatchObject({ at: 3, reveal: false });
  });

  it("目前的 agent 自己換區段時跟過去（看過的完了會變待機）", () => {
    const { key } = follow(null, [header, card("a", "done"), header, card("b", "idle")], "a");
    expect(follow(key, [header, card("b", "idle"), card("a", "idle")], "a")).toMatchObject({ at: 2, reveal: true });
  });

  it("收合起來的子 agent 算在上層那一格", () => {
    expect(follow(null, [header, card("a", "idle", "a1")], "a1")).toMatchObject({ at: 1, reveal: true });
  });

  it("子 agent 有自己的一格時，優先捲到那一格", () => {
    expect(follow(null, [card("a", "idle", "a1"), card("a1", "idle")], "a1")).toMatchObject({ at: 1 });
  });

  it("沒有目標或不在清單裡就不捲動，切回來時再捲", () => {
    const rows = [header, card("a", "idle")];
    const { key } = follow(null, rows, "a");
    const away = follow(key, rows, null);
    expect(away).toEqual({ key: null, at: -1, reveal: false });
    expect(follow(key, rows, "gone")).toEqual({ key: null, at: -1, reveal: false });
    expect(follow(away.key, rows, "a").reveal).toBe(true);
  });
});
