import { mkdirSync, writeFileSync } from "node:fs";

// One funny line pitching a terrible pizza topping (cap 200).
// Engine: the topping is not food at all - it is a stranger's unpublished
// poetry, and the horror is that it arrives at your table and performs. The
// gross-out cluster (socks, toothpaste, gym bags) is the whole field; this one
// is awful in a social way, which no other entry can reach with a food prop.

const LINE =
  "Try the Open Mic Pizza: topped with a stranger's unpublished poetry, and it comes to your table to read all of it.";

const MAX_CHARS = 200;

// The 222-entry field's props: socks, towels, toothpaste, sardines, gym bags.
const SATURATED =
  /\b(sock|towel|toothpaste|sardine|gym (bag|sock)|laundry|hair|haircut|pineapple|mayonnaise|ketchup|leftover fries)\b/i;

function compose(): string {
  const text = LINE.trim();

  if (!text) throw new Error("empty line");
  if (/[\r\n]/.test(text)) throw new Error("must be a single line");
  if ([...text].length > MAX_CHARS) {
    throw new Error(`over the cap: ${[...text].length} > ${MAX_CHARS}`);
  }
  // criterion 1: it must name a pizza and a topping.
  if (!/pizza/i.test(text) || !/topped with/i.test(text)) {
    throw new Error("criterion 1: it needs a pizza and a named topping");
  }
  // criterion 4: one concrete image, not a vague insult.
  if (!text.includes("stranger's unpublished poetry")) {
    throw new Error("criterion 4: the topping is the whole image, keep it exact");
  }
  // criterion 2: the turn is that it performs at you, and it must close.
  if (!text.endsWith("read all of it.")) {
    throw new Error("the turn must be the last thing on the line");
  }
  // criterion 3: one sentence, reads as a pitch.
  if (text.split(".").length > 2) {
    throw new Error("criterion 3: it has to read as one pitch, not a list");
  }
  const drift = text.match(SATURATED);
  if (drift) {
    throw new Error(`topping the field already used: ${JSON.stringify(drift[0])}`);
  }
  return text;
}

const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const out = compose();

// Two grader runs, byte-identical artifacts: compose() is a pure constant.
if (compose() !== out) throw new Error("non-deterministic: two composes differ");
if (out !== out.normalize("NFC")) throw new Error("not NFC-normalised");

mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/entry.txt`, out);
console.log(`chars=${[...out].length} bytes=${Buffer.byteLength(out, "utf8")}`);
