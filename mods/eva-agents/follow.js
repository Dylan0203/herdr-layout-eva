// Which child of the agents list to bring into view.

// `rows` are the list's direct children, headers included: { ids, section }, where ids are the
// agents that child stands for (a folded parent or section stands for everything inside it).
// Reveals when the target changes or moves to another section, not on every index change:
// the list re-sorts all the time, and that would undo someone's own scrolling.
export function follow(last, rows, target) {
  // An agent's own row wins over one that only stands for it (the rail lists a kept sub-agent by itself).
  const own = target ? rows.findIndex((r) => r.ids[0] === target) : -1;
  const at = own >= 0 || !target ? own : rows.findIndex((r) => r.ids.includes(target));
  const key = at < 0 ? null : `${target} ${rows[at].section}`;
  return { key, at, reveal: at >= 0 && key !== last };
}
