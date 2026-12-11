import { styleText } from "node:util";

const paint = (style) => (text) => styleText(style, String(text));

export const green = paint("green");
export const red = paint("red");
export const yellow = paint("yellow");
export const cyan = paint("cyan");
export const dim = paint("dim");
export const bold = paint("bold");

export const formatTime = (ms) => {
  if (ms < 1) return `${(ms * 1000).toFixed(0)}µs`;
  if (ms < 1000) return `${ms.toFixed(2)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

export const formatWait = (ms) => {
  const total = Math.ceil(ms / 1000);
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [
    days && `${days}d`,
    hours && `${hours}h`,
    minutes && `${minutes}m`,
    `${seconds}s`,
  ]
    .filter(Boolean)
    .join(" ");
};
