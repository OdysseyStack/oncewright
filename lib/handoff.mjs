// The handoff file and the kit's working files, shared by scripts/odyssey.mjs (setup, status),
// lib/threads.mjs, lib/cr.mjs and hooks/session-start.mjs.
import { readFileSync } from "node:fs";

export const HANDOFF = "directives/handoff/current.md";
// Timers that must outlive a session: one `## <id>` entry each, armed by /oncewright:handoff.
export const TIMERS = "directives/handoff/timers.md";

// The kit's working files: the handoff and the review findings. /oncewright:setup has git ignore
// them, and the repo-state readers leave them out.
export const REVIEWS = "references/CR reviews";
export const WORKING = ["directives/handoff/", `${REVIEWS}/`];
export const isWorking = (file) => WORKING.some((dir) => file.startsWith(dir));

// The first line /oncewright:handoff gives a message it has read: `<!-- read YYYY-MM-DD HH:MM -->`.
const READ_LINE = /^<!-- read (\d{4}-\d\d-\d\d \d\d:\d\d) -->(?:\r?\n|$)/;

// A slot holds a message once it has more than whitespace and HTML comments, the form every
// placeholder takes; a message under a read line has been read, and stays until the next write.
// -> "missing" | "unreadable" | "empty" | "read" | "held"
export function slotState(file) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (err) {
    return err.code === "ENOENT" ? "missing" : "unreadable";
  }
  if (!text.replace(/<!--[\s\S]*?-->/g, "").trim()) return "empty";
  return READ_LINE.test(text) ? "read" : "held";
}

// When the slot's message was read, as its read line says. -> the time, or null
export function readAt(file) {
  try {
    return READ_LINE.exec(readFileSync(file, "utf8"))?.[1] ?? null;
  } catch {
    return null;
  }
}
