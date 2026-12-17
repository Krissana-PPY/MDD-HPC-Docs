// "Copy commands only": the code blocks explain themselves with comments (`# ...`). This removes those comments so a reader
// can paste only the commands. It never touches `#SBATCH`, `#!/bin/bash`, `#include`, `$#`, `${#x}` or a # inside quotes.

/** The text of one line without its comment. A comment starts at a `#` that follows whitespace (or starts the line),
 *  is followed by whitespace (or ends the line), and is outside quotes. */
function stripComment(line) {
  let quote = "";
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === "\\" && quote === '"') i++;
      else if (c === quote) quote = "";
    } else if (c === "'" || c === '"') {
      quote = c;
    } else if (c === "\\") {
      i++;
    } else if (c === "#" && (i === 0 || /\s/.test(line[i - 1])) && (i === line.length - 1 || /\s/.test(line[i + 1]))) {
      return line.slice(0, i);
    }
  }
  return line;
}

export function commandsOnly(text) {
  const out = [];
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const had = raw.trim() !== "";
    const line = stripComment(raw).replace(/\s+$/, "");
    if (line === "" && had) continue; // a line that was only a comment disappears
    if (line === "" && out.length && out[out.length - 1] === "") continue; // no double blank lines
    out.push(line);
  }
  while (out.length && out[0] === "") out.shift();
  while (out.length && out[out.length - 1] === "") out.pop();
  return out.join("\n");
}

/** Does the block have any comment to remove? (decides whether the button is worth showing) */
export const hasComments = (text) => commandsOnly(text) !== text.replace(/\s+$/, "").replace(/^\s+/, "");
