import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import { getDay, loadState, saveState } from "./state.js";

const worker = fileURLToPath(new URL("./worker.js", import.meta.url));

export const startRun = (day, { quiet = false } = {}) => {
  const child = fork(worker, [String(day), ...(quiet ? ["--quiet"] : [])], {
    stdio: ["ignore", quiet ? "ignore" : "inherit", "inherit", "ipc"],
  });
  const parts = {};
  child.on("message", (message) => (parts[message.part] = message));

  const done = new Promise((resolve) =>
    child.on("close", (code) => resolve({ parts, ok: code === 0 })),
  );

  return { done, kill: () => child.kill("SIGKILL") };
};

export const record = (day, parts) => {
  const state = loadState();
  const entry = getDay(state, day);
  for (const { part, answer, time } of Object.values(parts)) {
    const stored = entry[`part${part}`];
    stored.result = answer;
    // Keep the timing of a correct solution while experimenting with others.
    const isWrong = stored.answer !== null && answer !== stored.answer;
    if (answer !== null && !isWrong) stored.time = Number(time.toFixed(3));
  }
  saveState(state);
};

export const runDay = async (day, options) => {
  const result = await startRun(day, options).done;
  record(day, result.parts);
  return result;
};
