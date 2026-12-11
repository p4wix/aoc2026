import { YEAR } from "./config.js";
import { parsePuzzle, parseSubmitResponse } from "./html.js";

export class AocError extends Error {}

const request = async (urlPath, { method = "GET", body } = {}) => {
  const session = process.env.AOC_SESSION_KEY?.trim().replace(/^session=/, "");
  if (!session) {
    throw new AocError(
      "No session key. Paste it into .env as AOC_SESSION_KEY=... (see .env.example)",
    );
  }

  const base = process.env.AOC_BASE_URL ?? "https://adventofcode.com";
  let response;
  try {
    response = await fetch(`${base}/${YEAR}${urlPath}`, {
      method,
      body,
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
      headers: {
        cookie: `session=${session}`,
        "user-agent": process.env.AOC_USER_AGENT || "personal-aoc-runner",
      },
    });
  } catch (error) {
    throw new AocError(`Network error: ${error.cause?.message ?? error.message}`);
  }

  const { status } = response;
  if (status === 404) throw new AocError("Puzzle is not available yet (404).");
  if (status === 400 || status === 500 || (status >= 300 && status < 400)) {
    throw new AocError(
      `Session key rejected (HTTP ${status}). Copy a fresh "session" cookie into .env.`,
    );
  }
  if (!response.ok) throw new AocError(`adventofcode.com returned ${status}.`);
  return response.text();
};

export const getInput = (day) => request(`/day/${day}/input`);

export const getPuzzle = async (day) =>
  parsePuzzle(await request(`/day/${day}`));

export const postAnswer = async (day, part, answer) =>
  parseSubmitResponse(
    await request(`/day/${day}/answer`, {
      method: "POST",
      body: new URLSearchParams({ level: String(part), answer }),
    }),
  );
