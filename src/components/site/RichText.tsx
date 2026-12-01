import { cn } from "@/lib/utils";

/** A short line with no terminal punctuation reads as a heading, not a sentence. */
const HEADING_MAX_LENGTH = 90;

/** A value in a label/value list is at most this long. */
const VALUE_MAX_LENGTH = 200;

/** This many label/value pairs in a row were a specification table. */
const SPEC_PAIRS_MIN = 2;

type Part =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "specs"; rows: [string, string][] };

/**
 * Renders imported store copy.
 *
 * The importer keeps paragraph breaks but strips all markup, so nothing here
 * is ever dangerouslySetInnerHTML. Lost structure is recovered by shape:
 *
 * - alternating short labels and values ("Material", "PVC", "Usage",
 *   "Indoor", …) were a specification table upstream, and are shown as
 *   label/value rows rather than as a column of headings;
 * - a lone short line is a heading;
 * - a line ending in a comma continues on the next.
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = parse(text);
  if (parts.length === 0) return null;

  return (
    <div className={cn("space-y-4", className)}>
      {parts.map((part, index) => {
        if (part.kind === "heading") {
          return (
            <h3
              key={index}
              className="pt-2 font-display text-base font-semibold text-foreground first:pt-0"
            >
              {part.text}
            </h3>
          );
        }
        if (part.kind === "paragraph") {
          return (
            <p
              key={index}
              className="text-[15px] leading-relaxed text-muted-foreground md:text-base"
            >
              {part.text}
            </p>
          );
        }
        return (
          <dl key={index} className="divide-y divide-border rounded-lg border border-border">
            {part.rows.map(([label, value], row) => (
              <div
                key={row}
                className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-sm"
              >
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
        );
      })}
    </div>
  );
}

/** A label: short, and not a sentence. */
function isLabel(block: string): boolean {
  return block.length <= HEADING_MAX_LENGTH && !/[.!?:]$/.test(block);
}

/** A value may be longer, and may end in a full stop, but is not prose. */
function isValue(block: string): boolean {
  return block.length <= VALUE_MAX_LENGTH && (block.match(/[.!?](\s|$)/g) ?? []).length <= 1;
}

function parse(text: string): Part[] {
  const raw = text
    .split(/(?:\r?\n){2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  // Re-join values that were split after a comma.
  const blocks: string[] = [];
  for (const block of raw) {
    const previous = blocks.at(-1);
    if (previous?.endsWith(",")) blocks[blocks.length - 1] = `${previous} ${block}`;
    else blocks.push(block);
  }

  const parts: Part[] = [];
  let index = 0;
  while (index < blocks.length) {
    // Label/value pairs, as long as they run.
    const rows: [string, string][] = [];
    let cursor = index;
    while (cursor + 1 < blocks.length && isLabel(blocks[cursor]) && isValue(blocks[cursor + 1])) {
      rows.push([blocks[cursor], blocks[cursor + 1].replace(/,$/, "")]);
      cursor += 2;
    }
    if (rows.length >= SPEC_PAIRS_MIN) {
      parts.push({ kind: "specs", rows });
      index = cursor;
      continue;
    }

    const block = blocks[index];
    parts.push(
      isLabel(block) ? { kind: "heading", text: block } : { kind: "paragraph", text: block },
    );
    index += 1;
  }
  return parts;
}
