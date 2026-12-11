export const lines = (text) => text.split("\n");

/** Groups separated by blank lines. */
export const blocks = (text) => text.split(/\n\s*\n/);

/** Every integer in the text: "x=-3, y=14" -> [-3, 14] */
export const ints = (text) => (text.match(/-?\d+/g) ?? []).map(Number);

/** Like ints, but treats "-" as a separator: "3-14" -> [3, 14] */
export const uints = (text) => (text.match(/\d+/g) ?? []).map(Number);

export const digits = (text) => uints(text.replace(/\d/g, "$& "));
