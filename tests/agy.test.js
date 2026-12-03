import { describe, it, expect } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// The Antigravity reader is a python script beside the mod: it reads one
// conversation db and prints its latest used and window token counts.
const hasPython = spawnSync("python3", ["--version"]).status === 0;

const setup = `
import sqlite3
import sys

def varint(n):
    out = bytearray()
    while True:
        b = n & 0x7f
        n >>= 7
        out.append(b | (0x80 if n else 0))
        if not n:
            return bytes(out)

def field(number, wire, value):
    if wire == 0:
        return varint((number << 3) | wire) + varint(value)
    return varint((number << 3) | wire) + varint(len(value)) + value

def message(number, payload):
    return field(number, 2, payload)

def usage(used, window):
    inside = field(1, 0, used) + field(4, 0, window)
    return message(1, message(9, message(10, inside)))

con = sqlite3.connect(sys.argv[1])
con.execute("create table gen_metadata (idx integer primary key, data blob)")
con.execute("insert into gen_metadata values (0, ?)", (usage(100, 1000),))
con.execute("insert into gen_metadata values (1, ?)", (usage(200, 2000),))
con.execute("insert into gen_metadata values (2, ?)", (b"",))
con.commit()
`;

describe.skipIf(!hasPython)("agy.py", () => {
  it("prints the latest used and window from gen_metadata", () => {
    const dir = mkdtempSync(join(tmpdir(), "eva-agy-"));
    const db = join(dir, "conversation.db");
    try {
      execFileSync("python3", ["-c", setup, db]);
      const out = execFileSync("python3", ["mods/eva-agents/agy.py", db], { encoding: "utf8" });
      expect(out.trim()).toBe("200 2000");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("prints nothing for a db without usage", () => {
    const dir = mkdtempSync(join(tmpdir(), "eva-agy-"));
    const db = join(dir, "conversation.db");
    try {
      execFileSync("python3", ["-c", 'import sqlite3,sys; con=sqlite3.connect(sys.argv[1]); con.execute("create table gen_metadata (idx integer primary key, data blob)"); con.commit()', db]);
      const out = execFileSync("python3", ["mods/eva-agents/agy.py", db], { encoding: "utf8" });
      expect(out.trim()).toBe("");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
