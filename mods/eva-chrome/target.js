// What the signal field's title card names: the active space, and the agent and tab in focus.

// The agent is the one focused itself: focused().agent keeps the last one while a plain shell has the focus.
export function target(focus, agents, spaces) {
  const space = spaces.find((s) => s.active);
  const agent = agents.find((a) => a.focused);
  const tab = space?.tabs?.find((t) => t.id === focus?.tab)?.name;
  return {
    name: (space?.name ?? "NO ACTIVE SPACE").toUpperCase(),
    // A tab nobody named is called by its number, which says nothing here.
    detail: [agent ? agent.program?.name ?? agent.address : "NO AGENT", /^\d+$/.test(tab ?? "") ? null : tab].filter(Boolean).join(" / ").toUpperCase(),
    status: agent?.status ?? null,
    place: { space: space?.id ?? null, spot: [focus?.tab, agent?.address].join(" ") },
  };
}

// Which lines of the card are new since the last target, and so slide in; null when none are.
// Only where you are counts: a status or a name changing in place doesn't.
export function arrivals(last, next) {
  if (!last) return null;
  const name = last.place.space !== next.place.space;
  const detail = name || last.place.spot !== next.place.spot;
  return detail ? { name, detail } : null;
}

// The largest size, 20 to 42px, at which the name fits the width; capitals run about 0.72em, kanji 1em.
export function nameSize(name, width) {
  const em = [...name].reduce((sum, c) => sum + (c.codePointAt(0) > 0x2e80 ? 1 : 0.72), 0);
  return Math.max(20, Math.min(42, Math.floor(width / em)));
}
