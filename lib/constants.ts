export const MAX_LOG_LENGTH = 50_000;

export const PLACEHOLDER_LOG = `2026-04-01, Website redesign kickoff call, 1.5
2026-04-03, Homepage wireframes, 3:30
2026-04-05, Client feedback revisions, 2h
2026-04-07, Mobile responsive layout, 4.0
2026-04-10, Final review and handoff, 1:15`;

export const DATE_FORMATS = [
  // ISO: 2026-04-01
  /^(\d{4}[-/]\d{1,2}[-/]\d{1,2})/,
  // US: 04/01/2026 or 4/1/26
  /^(\d{1,2}\/\d{1,2}\/\d{2,4})/,
  // Written: Apr 1, 2026 or April 1 2026
  /^([A-Za-z]+ \d{1,2},? \d{4})/,
  // DD-MM-YYYY or DD/MM/YYYY
  /^(\d{1,2}[-/.]\d{1,2}[-/.]\d{4})/,
] as const;

export const HOUR_PATTERNS = [
  // HH:MM format like 1:30 or 01:30
  /(\d{1,2}):(\d{2})\s*(?:h(?:rs?|ours?)?)?$/i,
  // Decimal with optional h/hr/hrs/hour/hours suffix like 1.5h or 2.0
  /(\d+(?:\.\d+)?)\s*(?:h(?:rs?|ours?)?)?$/i,
] as const;
