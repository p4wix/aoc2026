// Tiny parsers for the few bits of adventofcode.com HTML the runner needs.

const ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };

const decode = (text) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (match, code) => {
    if (code[0] !== "#") return ENTITIES[code] ?? match;
    const isHex = code[1].toLowerCase() === "x";
    return String.fromCodePoint(
      parseInt(code.slice(isHex ? 2 : 1), isHex ? 16 : 10),
    );
  });

export const toText = (html) => decode(html.replace(/<[^>]*>/g, ""));

/** The first code block introduced by a paragraph that matches `intro`. */
const findExample = (article, intro) => {
  for (const block of article.matchAll(
    /<pre><code>([\s\S]*?)<\/code><\/pre>/g,
  )) {
    const before = article.slice(0, block.index);
    const paragraph = before.slice(before.lastIndexOf("<p>"));
    if (intro.test(toText(paragraph))) {
      return toText(block[1]).replace(/\n+$/, "");
    }
  }
  return null;
};

/** The expected answer is usually the last highlighted code in the text. */
const findExpected = (article) => {
  const matches = [
    ...article.matchAll(
      /<code>\s*<em>([^<]*)<\/em>\s*<\/code>|<em>\s*<code>([^<]*)<\/code>\s*<\/em>/g,
    ),
  ];
  const last = matches.at(-1);
  return last ? decode(last[1] ?? last[2]).trim() : null;
};

export const parsePuzzle = (html) => {
  const articles = [
    ...html.matchAll(/<article class="day-desc">([\s\S]*?)<\/article>/g),
  ].map((match) => match[1]);

  const title = html.match(/--- Day \d+: (.*?) ---/);

  return {
    title: title ? toText(title[1]) : null,
    parts: articles.map((article, index) => ({
      // Part 2 often only walks through the part 1 example again, so a new
      // example is accepted only when the text clearly announces one.
      example: findExample(
        article,
        index === 0 ? /example/i : /(for|larger|another|new|different) example/i,
      ),
      expected: findExpected(article),
    })),
    answers: [
      ...html.matchAll(/Your puzzle answer was <code>([\s\S]*?)<\/code>/g),
    ].map((match) => toText(match[1])),
    complete: html.includes("Both parts of this puzzle are complete"),
  };
};

const NUMBER_WORDS = [
  "zero", "one", "two", "three", "four", "five",
  "six", "seven", "eight", "nine", "ten",
]; // prettier-ignore

const parseWait = (text) => {
  const left = text.match(/You have (?:(\d+)h )?(?:(\d+)m )?(\d+)s left/i);
  if (left) {
    const [hours = 0, minutes = 0, seconds] = left.slice(1);
    return (hours * 3600 + minutes * 60 + Number(seconds)) * 1000;
  }
  const minutes = text.match(/wait (\w+) minutes?/i);
  if (!minutes) return 0;
  const word = NUMBER_WORDS.indexOf(minutes[1].toLowerCase());
  const amount = word >= 0 ? word : Number(minutes[1]);
  return Number.isFinite(amount) ? amount * 60_000 : 0;
};

export const parseSubmitResponse = (html) => {
  const main = html.match(/<main>([\s\S]*?)<\/main>/);
  const message = toText(main ? main[1] : html)
    .replace(/\s+/g, " ")
    .trim();
  const waitMs = parseWait(message);

  let status = "unknown";
  if (message.includes("That's the right answer")) status = "correct";
  else if (message.includes("That's not the right answer")) status = "wrong";
  else if (message.includes("You gave an answer too recently")) status = "wait";
  else if (message.includes("solving the right level")) status = "done";

  let hint = null;
  if (message.includes("too high")) hint = "high";
  else if (message.includes("too low")) hint = "low";

  return { status, hint, waitMs, message };
};
