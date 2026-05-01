"use client";

import { useState } from "react";
import type { WorkReport } from "@/lib/types";
import { toPlainText, toHtml } from "@/lib/formatter";

interface ReportOutputProps {
  report: WorkReport;
  parseErrors: string[];
}

type OutputTab = "preview" | "plain" | "html";

export default function ReportOutput({ report, parseErrors }: ReportOutputProps) {
  const [activeTab, setActiveTab] = useState<OutputTab>("preview");
  const [copied, setCopied] = useState(false);

  const plainText = toPlainText(report);
  const htmlText = toHtml(report);

  async function handleCopy() {
    const content = activeTab === "html" ? htmlText : plainText;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement("textarea");
      el.value = content;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const tabs: { id: OutputTab; label: string }[] = [
    { id: "preview", label: "Preview" },
    { id: "plain", label: "Plain Text" },
    { id: "html", label: "HTML" },
  ];

  return (
    <div className="space-y-4">
      {parseErrors.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-800 mb-2">
            {parseErrors.length} line{parseErrors.length !== 1 ? "s" : ""} skipped — could not be parsed:
          </p>
          <ul className="space-y-1">
            {parseErrors.map((err, i) => (
              <li key={i} className="text-xs text-amber-700 font-mono">
                {err}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-indigo-100 text-indigo-700"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            {copied ? (
              <>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy
              </>
            )}
          </button>
        </div>

        <div className="p-4">
          {activeTab === "preview" && <PreviewTab report={report} />}
          {activeTab === "plain" && (
            <pre className="whitespace-pre-wrap text-xs font-mono text-gray-700 leading-relaxed">
              {plainText}
            </pre>
          )}
          {activeTab === "html" && (
            <pre className="whitespace-pre-wrap text-xs font-mono text-gray-700 leading-relaxed overflow-x-auto">
              {htmlText}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

function PreviewTab({ report }: { report: WorkReport }) {
  const { config, taskGroups, totalHours, totalCost } = report;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-bold text-gray-900">
          Work Summary — {config.reportPeriod}
        </h3>
        <p className="text-sm text-gray-500">
          <span className="font-medium text-gray-700">{config.clientName}</span>
          &nbsp;&middot;&nbsp;
          {config.projectName}
        </p>
      </div>

      <div className="space-y-3">
        {taskGroups.map((group, i) => (
          <div key={i} className="rounded-lg border border-gray-100 bg-gray-50">
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
              <span className="text-sm font-semibold text-gray-800">{group.task}</span>
              <span className="text-sm font-semibold text-indigo-700">{group.totalHours}h</span>
            </div>
            <div className="divide-y divide-gray-100">
              {group.entries.map((entry, j) => (
                <div key={j} className="flex items-center justify-between px-4 py-1.5">
                  <span className="text-xs text-gray-500">{entry.date}</span>
                  <span className="text-xs text-gray-600">{entry.hours}h</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 space-y-1">
        <div className="flex justify-between text-sm font-bold text-gray-900">
          <span>Total Hours</span>
          <span>{totalHours}h</span>
        </div>
        {totalCost !== null && config.hourlyRate !== null && (
          <>
            <div className="flex justify-between text-xs text-gray-500">
              <span>Rate</span>
              <span>${config.hourlyRate.toFixed(2)}/hr</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-indigo-700">
              <span>Total Cost</span>
              <span>${totalCost.toFixed(2)}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
