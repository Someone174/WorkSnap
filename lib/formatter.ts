import type { TimeEntry, TaskGroup, WorkReport, ReportConfig } from "./types";

function groupByTask(entries: TimeEntry[]): TaskGroup[] {
  const map = new Map<string, TimeEntry[]>();

  for (const entry of entries) {
    const key = entry.task.toLowerCase();
    const existing = map.get(key);
    if (existing) {
      existing.push(entry);
    } else {
      map.set(key, [entry]);
    }
  }

  return Array.from(map.entries()).map(([, groupEntries]) => {
    const totalHours = groupEntries.reduce((sum, e) => sum + e.hours, 0);
    return {
      task: groupEntries[0].task,
      entries: groupEntries,
      totalHours: Math.round(totalHours * 100) / 100,
    };
  });
}

export function buildReport(
  entries: TimeEntry[],
  config: ReportConfig
): WorkReport {
  const taskGroups = groupByTask(entries);
  const totalHours = Math.round(
    taskGroups.reduce((sum, g) => sum + g.totalHours, 0) * 100
  ) / 100;
  const totalCost =
    config.hourlyRate !== null
      ? Math.round(totalHours * config.hourlyRate * 100) / 100
      : null;

  return {
    config,
    taskGroups,
    totalHours,
    totalCost,
    generatedAt: new Date().toISOString(),
  };
}

function formatHours(hours: number): string {
  return hours % 1 === 0 ? `${hours}h` : `${hours}h`;
}

export function toPlainText(report: WorkReport): string {
  const { config, taskGroups, totalHours, totalCost } = report;
  const lines: string[] = [];

  lines.push(`Work Summary — ${config.reportPeriod}`);
  lines.push(`Client: ${config.clientName}`);
  lines.push(`Project: ${config.projectName}`);
  lines.push("─".repeat(50));
  lines.push("");

  for (const group of taskGroups) {
    lines.push(`${group.task} (${formatHours(group.totalHours)})`);
    for (const entry of group.entries) {
      lines.push(`  ${entry.date}  ${formatHours(entry.hours)}`);
    }
    lines.push("");
  }

  lines.push("─".repeat(50));
  lines.push(`Total Hours: ${formatHours(totalHours)}`);
  if (totalCost !== null && config.hourlyRate !== null) {
    lines.push(
      `Rate: $${config.hourlyRate.toFixed(2)}/hr`
    );
    lines.push(`Total Cost: $${totalCost.toFixed(2)}`);
  }

  return lines.join("\n");
}

export function toHtml(report: WorkReport): string {
  const { config, taskGroups, totalHours, totalCost } = report;

  const taskRows = taskGroups
    .map((group) => {
      const entryRows = group.entries
        .map(
          (e) =>
            `<tr><td style="padding:4px 16px;color:#6b7280;">${e.date}</td><td style="padding:4px 16px;color:#6b7280;text-align:right;">${formatHours(e.hours)}</td></tr>`
        )
        .join("");
      return `<tr style="background:#f9fafb;"><td colspan="2" style="padding:8px 16px;font-weight:600;">${group.task} — ${formatHours(group.totalHours)}</td></tr>${entryRows}`;
    })
    .join("");

  const costRow =
    totalCost !== null && config.hourlyRate !== null
      ? `<tr><td style="padding:6px 16px;color:#6b7280;">Rate</td><td style="padding:6px 16px;text-align:right;color:#6b7280;">$${config.hourlyRate.toFixed(2)}/hr</td></tr>
         <tr><td style="padding:6px 16px;font-weight:700;">Total Cost</td><td style="padding:6px 16px;text-align:right;font-weight:700;">$${totalCost.toFixed(2)}</td></tr>`
      : "";

  return `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111827;">
  <h2 style="margin-bottom:4px;">Work Summary — ${config.reportPeriod}</h2>
  <p style="margin:0;color:#6b7280;"><strong>Client:</strong> ${config.clientName} &nbsp;|&nbsp; <strong>Project:</strong> ${config.projectName}</p>
  <hr style="margin:16px 0;border:none;border-top:1px solid #e5e7eb;" />
  <table style="width:100%;border-collapse:collapse;">
    ${taskRows}
    <tr><td colspan="2" style="padding:8px 0;"></td></tr>
    <tr style="border-top:2px solid #e5e7eb;">
      <td style="padding:8px 16px;font-weight:700;">Total Hours</td>
      <td style="padding:8px 16px;text-align:right;font-weight:700;">${formatHours(totalHours)}</td>
    </tr>
    ${costRow}
  </table>
</div>`;
}
