#!/usr/bin/env python3
# The latest Antigravity CLI model request's context use: the used and window
# token counts from the gen_metadata protobuf (fields 1.9.10.1 and 1.9.10.4).
# Read-only, no network. Prints "used window" or nothing.
import sqlite3
import sys
from pathlib import Path


def varint(b, i):
    r = s = 0
    while True:
        c = b[i]
        i += 1
        r |= (c & 0x7F) << s
        s += 7
        if not c & 0x80:
            return r, i


def fields(b):
    i = 0
    while i < len(b):
        try:
            key, i = varint(b, i)
        except IndexError:
            return
        f, w = key >> 3, key & 7
        if w == 0:
            v, i = varint(b, i)
            yield f, v
        elif w == 1:
            i += 8
        elif w == 2:
            n, i = varint(b, i)
            yield f, b[i : i + n]
            i += n
        elif w == 5:
            i += 4
        else:
            return


def message(b, field):
    for f, v in fields(b):
        if f == field and isinstance(v, bytes):
            return v


def number(b, field):
    for f, v in fields(b):
        if f == field and isinstance(v, int):
            return v


try:
    con = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + "?mode=ro", uri=True)
    for (data,) in con.execute("select data from gen_metadata order by idx desc"):
        top = message(data or b"", 1)
        nine = message(top or b"", 9)
        ten = message(nine or b"", 10)
        used, window = number(ten or b"", 1), number(ten or b"", 4)
        if used and window:
            print(used, window)
            break
except Exception:
    pass
