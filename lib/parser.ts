import type { TimeEntry, ParsedLog } from "./types";
import { DATE_FORMATS, HOUR_PATTERNS } from "./constants";

function parseDate(raw: string): string | null {
  for (const pattern of DATE_FORMATS) {
    const match = raw.match(pattern);
    if (match) {
      const candidate = match[1];
      const d = new Date(candidate.replace(/\//g, "-"));
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
      }
    }
  }
  return null;
}

function parseHours(raw: string): number | null {
  const colonMatch = raw.match(HOUR_PATTERNS[0]);
  if (colonMatch) {
    const hrs = parseInt(colonMatch[1], 10);
    const mins = parseInt(colonMatch[2], 10);
    if (mins >= 60) return null;
    return Math.round((hrs + mins / 60) * 100) / 100;
  }

  const decimalMatch = raw.match(HOUR_PATTERNS[1]);
  if (decimalMatch) {
    const hrs = parseFloat(decimalMatch[1]);
    if (hrs > 0 && hrs <= 24) return Math.round(hrs * 100) / 100;
  }

  return null;
}

function parseLine(
  line: string,
  lineNum: number
): TimeEntry | { error: string } {
  const trimmed = line.trim();
  if (!trimmed) return { error: "" };

  // Support CSV, tab-separated, or "," as delimiter
  const delimiter = trimmed.includes("\t") ? "\t" : ",";
  const parts = trimmed.split(delimiter).map((p) => p.trim());

  if (parts.length < 2) {
    return { error: `Line ${lineNum}: not enough columns — "${trimmed}"` };
  }

  // Try: date in first col, hours in last col, task in middle
  const dateStr = parseDate(parts[0]);
  if (!dateStr) {
    return { error: `Line ${lineNum}: unrecognized date — "${parts[0]}"` };
  }

  const hoursRaw = parts[parts.length - 1];
  const hours = parseHours(hoursRaw);
  if (hours === null) {
    return { error: `Line ${lineNum}: unrecognized hours — "${hoursRaw}"` };
  }

  // Task is everything between first and last columns (or last non-date/hours col)
  const taskParts = parts.length > 2 ? parts.slice(1, -1) : [parts[1]];
  const task = taskParts.join(", ").trim();

  if (!task) {
    return { error: `Line ${lineNum}: missing task description` };
  }

  return { date: dateStr, task, hours };
}

export function parseTimeLog(rawText: string): ParsedLog {
  const lines = rawText
    .split(/\r?\n/)
    .map((l, i) => ({ line: l, num: i + 1 }));

  const entries: TimeEntry[] = [];
  const errors: string[] = [];

  for (const { line, num } of lines) {
    if (!line.trim()) continue;

    // Skip obvious header rows
    if (/^(date|day|when|task|description|hours?|duration|time)/i.test(line.trim())) {
      continue;
    }

    const result = parseLine(line, num);
    if ("error" in result) {
      if (result.error) errors.push(result.error);
    } else {
      entries.push(result);
    }
  }

  return { entries, errors };
}
