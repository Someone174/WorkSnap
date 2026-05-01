"use client";

import { useState } from "react";
import type { ReportConfig } from "@/lib/types";
import { PLACEHOLDER_LOG, MAX_LOG_LENGTH } from "@/lib/constants";

interface TimeLogFormProps {
  onGenerate: (rawLog: string, config: ReportConfig) => void;
  isLoading: boolean;
}

interface FormErrors {
  rawLog?: string;
  clientName?: string;
  projectName?: string;
  reportPeriod?: string;
  hourlyRate?: string;
}

function validate(
  rawLog: string,
  clientName: string,
  projectName: string,
  reportPeriod: string,
  hourlyRateStr: string
): FormErrors {
  const errors: FormErrors = {};

  if (!rawLog.trim()) {
    errors.rawLog = "Paste your time log entries to get started.";
  } else if (rawLog.length > MAX_LOG_LENGTH) {
    errors.rawLog = `Log is too long (max ${MAX_LOG_LENGTH.toLocaleString()} characters).`;
  }

  if (!clientName.trim()) {
    errors.clientName = "Client name is required.";
  }

  if (!projectName.trim()) {
    errors.projectName = "Project name is required.";
  }

  if (!reportPeriod.trim()) {
    errors.reportPeriod = "Report period is required (e.g. April 2026).";
  }

  if (hourlyRateStr.trim()) {
    const rate = parseFloat(hourlyRateStr);
    if (isNaN(rate) || rate <= 0) {
      errors.hourlyRate = "Enter a valid hourly rate greater than 0.";
    } else if (rate > 10_000) {
      errors.hourlyRate = "Hourly rate seems too high. Please double-check.";
    }
  }

  return errors;
}

export default function TimeLogForm({ onGenerate, isLoading }: TimeLogFormProps) {
  const [rawLog, setRawLog] = useState("");
  const [clientName, setClientName] = useState("");
  const [projectName, setProjectName] = useState("");
  const [reportPeriod, setReportPeriod] = useState("");
  const [hourlyRateStr, setHourlyRateStr] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const newErrors = validate(rawLog, clientName, projectName, reportPeriod, hourlyRateStr);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const hourlyRate = hourlyRateStr.trim() ? parseFloat(hourlyRateStr) : null;
    onGenerate(rawLog, { clientName: clientName.trim(), projectName: projectName.trim(), reportPeriod: reportPeriod.trim(), hourlyRate });
  }

  function loadExample() {
    setRawLog(PLACEHOLDER_LOG);
    setClientName("Acme Corp");
    setProjectName("Website Redesign");
    setReportPeriod("April 2026");
    setHourlyRateStr("85");
    setErrors({});
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <div className="flex items-center justify-between mb-1">
          <label htmlFor="rawLog" className="block text-sm font-semibold text-gray-700">
            Time Log <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={loadExample}
            className="text-xs text-indigo-600 hover:text-indigo-800 underline underline-offset-2"
          >
            Load example
          </button>
        </div>
        <textarea
          id="rawLog"
          value={rawLog}
          onChange={(e) => setRawLog(e.target.value)}
          placeholder={`Paste CSV, spreadsheet rows, or Toggl export here.\nExamples:\n2026-04-01, Client call, 1:30\n2026-04-03, Design mockups, 3.5h\n04/05/2026\tCode review\t2`}
          rows={8}
          className={`w-full rounded-lg border px-3 py-2 text-sm font-mono text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y ${
            errors.rawLog ? "border-red-400 bg-red-50" : "border-gray-300 bg-white"
          }`}
        />
        <p className="mt-1 text-xs text-gray-500">
          Accepts CSV, tab-separated, Toggl export, or typed entries. Each row needs a date, task, and hours.
        </p>
        {errors.rawLog && (
          <p className="mt-1 text-xs text-red-600">{errors.rawLog}</p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="clientName" className="block text-sm font-semibold text-gray-700 mb-1">
            Client Name <span className="text-red-500">*</span>
          </label>
          <input
            id="clientName"
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="e.g. Acme Corp"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.clientName ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {errors.clientName && (
            <p className="mt-1 text-xs text-red-600">{errors.clientName}</p>
          )}
        </div>

        <div>
          <label htmlFor="projectName" className="block text-sm font-semibold text-gray-700 mb-1">
            Project Name <span className="text-red-500">*</span>
          </label>
          <input
            id="projectName"
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. Website Redesign"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.projectName ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {errors.projectName && (
            <p className="mt-1 text-xs text-red-600">{errors.projectName}</p>
          )}
        </div>

        <div>
          <label htmlFor="reportPeriod" className="block text-sm font-semibold text-gray-700 mb-1">
            Report Period <span className="text-red-500">*</span>
          </label>
          <input
            id="reportPeriod"
            type="text"
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value)}
            placeholder="e.g. April 2026"
            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              errors.reportPeriod ? "border-red-400 bg-red-50" : "border-gray-300"
            }`}
          />
          {errors.reportPeriod && (
            <p className="mt-1 text-xs text-red-600">{errors.reportPeriod}</p>
          )}
        </div>

        <div>
          <label htmlFor="hourlyRate" className="block text-sm font-semibold text-gray-700 mb-1">
            Hourly Rate (optional)
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400 text-sm">$</span>
            <input
              id="hourlyRate"
              type="number"
              min="0"
              step="0.01"
              value={hourlyRateStr}
              onChange={(e) => setHourlyRateStr(e.target.value)}
              placeholder="85.00"
              className={`w-full rounded-lg border pl-7 pr-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.hourlyRate ? "border-red-400 bg-red-50" : "border-gray-300"
              }`}
            />
          </div>
          {errors.hourlyRate && (
            <p className="mt-1 text-xs text-red-600">{errors.hourlyRate}</p>
          )}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? "Generating report…" : "Generate Work Report"}
      </button>
    </form>
  );
}
