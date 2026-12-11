import { DAYS } from "./config.js";
import { postAnswer } from "./client.js";
import { fetchDay } from "./days.js";
import { updateReadme } from "./readme.js";
import { getDay, loadState, markSolved, saveState } from "./state.js";
import { formatWait, green, red, yellow } from "./term.js";

const isInteger = (text) => /^-?\d+$/.test(text);

/** Returns why an answer is pointless to send, or null if it is worth a try. */
export const rejectReason = (part, answer) => {
  if (answer.includes("\n")) {
    return "The answer is ASCII art. Read the letters and send them with: s LETTERS";
  }
  if (part.wrong.includes(answer)) return `${answer} was already rejected.`;
  if (!isInteger(answer)) return null;
  if (part.tooLow !== null && BigInt(answer) <= BigInt(part.tooLow)) {
    return `${answer} is too low (${part.tooLow} already was).`;
  }
  if (part.tooHigh !== null && BigInt(answer) >= BigInt(part.tooHigh)) {
    return `${answer} is too high (${part.tooHigh} already was).`;
  }
  return null;
};

const refreshQuietly = async (day) => {
  try {
    await fetchDay(day, { refresh: true });
  } catch (error) {
    console.log(yellow(error.message));
  }
};

/**
 * Sends the first unsolved part. `parts` comes from the latest run, `manual`
 * overrides the computed answer. Resolves to true when a star was collected.
 */
export const submit = async (day, parts, { force = false, manual } = {}) => {
  const state = loadState();
  const entry = getDay(state, day);
  const part = !entry.part1.solved ? 1 : !entry.part2.solved ? 2 : null;

  if (part === null) {
    console.log(green("Both parts are already solved."));
    return false;
  }
  if (day === DAYS && part === 2) {
    console.log(yellow("The last star is claimed on the website once you have all the others."));
    return false;
  }

  const run = parts[part];
  const answer = manual ?? run?.answer;
  if (!answer) {
    console.log(yellow(`Part ${part} has no answer yet.`));
    return false;
  }
  if (!manual && run.testsFailed && !force) {
    console.log(yellow(`Part ${part} fails its example. Use "s!" to send anyway.`));
    return false;
  }

  const stored = entry[`part${part}`];
  const reason = rejectReason(stored, answer);
  if (reason) {
    console.log(yellow(reason));
    return false;
  }
  const wait = state.cooldownUntil - Date.now();
  if (wait > 0) {
    console.log(yellow(`Cooldown, try again in ${formatWait(wait)}.`));
    return false;
  }

  console.log(`Sending part ${part}: ${answer}`);
  const response = await postAnswer(day, part, answer);
  state.cooldownUntil = response.waitMs ? Date.now() + response.waitMs : 0;

  if (response.status === "correct") {
    markSolved(stored, answer);
    saveState(state);
    updateReadme();
    console.log(green(`★ Part ${part} solved!`));
    // Downloads the part 2 description, with its example.
    if (part === 1) await refreshQuietly(day);
    return true;
  }

  if (response.status === "wrong") {
    stored.wrong.push(answer);
    if (isInteger(answer) && response.hint === "low") stored.tooLow = answer;
    if (isInteger(answer) && response.hint === "high") stored.tooHigh = answer;
    const hint = response.hint ? ` (too ${response.hint})` : "";
    console.log(red(`✗ Wrong answer${hint}.`));
  } else if (response.status === "wait") {
    console.log(yellow("Sent too soon."));
  } else if (response.status === "done") {
    console.log(yellow("Already solved on the website, syncing."));
  } else {
    console.log(red(`Unexpected response: ${response.message}`));
  }

  saveState(state);
  if (response.waitMs) {
    console.log(yellow(`Next attempt in ${formatWait(response.waitMs)}.`));
  }
  if (response.status === "done") await refreshQuietly(day);
  return false;
};
