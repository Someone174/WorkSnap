"use client";

import { useState, useCallback } from "react";
import type { WorkReport, ReportConfig } from "@/lib/types";
import { parseTimeLog } from "@/lib/parser";
import { buildReport } from "@/lib/formatter";
import TimeLogForm from "@/components/TimeLogForm";
import ReportOutput from "@/components/ReportOutput";

interface AppState {
  report: WorkReport | null;
  parseErrors: string[];
  appError: string | null;
  isLoading: boolean;
}

export default function Home() {
  const [state, setState] = useState<AppState>({
    report: null,
    parseErrors: [],
    appError: null,
    isLoading: false,
  });

  const handleGenerate = useCallback((rawLog: string, config: ReportConfig) => {
    setState((prev) => ({ ...prev, isLoading: true, appError: null }));

    try {
      const { entries, errors } = parseTimeLog(rawLog);

      if (entries.length === 0) {
        setState({
          report: null,
          parseErrors: errors,
          appError:
            "No valid time entries could be parsed. Check that each row has a date, task description, and hours.",
          isLoading: false,
        });
        return;
      }

      const report = buildReport(entries, config);
      setState({
        report,
        parseErrors: errors,
        appError: null,
        isLoading: false,
      });
    } catch (err) {
      setState({
        report: null,
        parseErrors: [],
        appError:
          err instanceof Error
            ? err.message
            : "An unexpected error occurred. Please try again.",
        isLoading: false,
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600">
              <svg
                className="h-5 w-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">
                WorkSnap
              </h1>
              <p className="text-xs text-gray-500">
                Paste your time log, get a polished client report in seconds.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <div className="space-y-8">
          <section>
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                Your time log details
              </h2>
              <TimeLogForm
                onGenerate={handleGenerate}
                isLoading={state.isLoading}
              />
            </div>
          </section>

          {state.isLoading && (
            <div className="flex items-center justify-center py-10 text-sm text-gray-500 gap-2">
              <svg
                className="h-4 w-4 animate-spin text-indigo-600"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Parsing your time log&#8230;
            </div>
          )}

          {state.appError && !state.isLoading && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-4">
              <div className="flex items-start gap-3">
                <svg
                  className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-red-800">
                    Could not generate report
                  </p>
                  <p className="mt-1 text-xs text-red-700">{state.appError}</p>
                </div>
              </div>
              {state.parseErrors.length > 0 && (
                <ul className="mt-3 space-y-1 pl-7">
                  {state.parseErrors.map((err, i) => (
                    <li key={i} className="text-xs text-red-600 font-mono">
                      {err}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {state.report && !state.isLoading && (
            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">
                Your work report
              </h2>
              <ReportOutput
                report={state.report}
                parseErrors={state.parseErrors}
              />
            </section>
          )}
        </div>
      </main>

      <footer className="mt-16 border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-3xl px-4 py-5 sm:px-6 text-center text-xs text-gray-400">
          WorkSnap &mdash; free, no account required, runs entirely in your browser.
        </div>
      </footer>
    </div>
  );
}
