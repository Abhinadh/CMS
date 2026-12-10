"use client";

import React from "react";
import { Check, Copy, KeyRound } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000";

function sampleValue(field: any): unknown {
  switch (String(field.fieldType || "TEXT").toUpperCase()) {
    case "NUMBER": return 0;
    case "BOOLEAN": return false;
    case "DATE": return "2026-01-31";
    case "DATETIME": return "2026-01-31T12:00:00.000Z";
    case "JSON": return {};
    case "ARRAY": return [];
    case "MULTI_SELECT": return field.settings?.options?.[0] ? [field.settings.options[0]] : [];
    case "RELATION": return "00000000-0000-4000-8000-000000000000";
    case "UPLOAD": return "<asset-id-or-url>";
    case "PASSWORD": return "<password>";
    case "EMAIL": return "vendor@example.com";
    case "SELECT": return field.settings?.options?.[0] || "<option>";
    case "NUMBER_INT": return 0;
    default: return `Example ${field.displayName || field.fieldName}`;
  }
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 transition hover:border-slate-500 hover:bg-slate-800"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : "Copy JSON"}
    </button>
  );
}

export function CollectionApiDocs({ collection }: { collection: any }) {
  const basePath = `/api/content/${collection.slug}`;
  const writableFields = (collection.fields || []).filter((field: any) =>
    field.fieldName && !["id", "created_at", "updated_at", "deleted_at", "version", "status"].includes(field.fieldName),
  );
  const sampleBody = Object.fromEntries(writableFields.map((field: any) => [field.fieldName, sampleValue(field)]));
  const bodyJson = JSON.stringify(sampleBody, null, 2);
  const endpoints = [
    ["GET", basePath, "List records (supports page, limit, sort, and filter query parameters)", "read:content"],
    ["GET", `${basePath}/{id}`, "Get one record", "read:content"],
    ["POST", basePath, "Create a record; send the JSON body below", "create:content"],
    ["PUT", `${basePath}/{id}`, "Replace/update a record; send the JSON body below", "update:content"],
    ["PATCH", `${basePath}/{id}`, "Update provided fields; send a partial JSON body", "update:content"],
    ["DELETE", `${basePath}/{id}`, "Delete a record", "delete:content"],
  ];

  return (
    <section className="rounded-xl border border-slate-700/70 bg-slate-900/55 p-4 sm:p-5 space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Generated API</h3>
          <p className="mt-1 text-xs text-slate-400">These dynamic endpoints use this collection’s slug and fields.</p>
        </div>
        <a href={`${API_BASE}/api/docs`} target="_blank" rel="noreferrer" className="text-xs text-indigo-300 hover:text-indigo-200 underline underline-offset-4">
          Open API docs
        </a>
      </div>

      <div className="space-y-2">
        {endpoints.map(([method, path, description, permission]) => (
          <div key={`${method}-${path}`} className="flex flex-col gap-1.5 rounded-lg border border-slate-800 bg-slate-950/55 p-2.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 sm:min-w-0 sm:flex-1">
              <span className={`w-16 shrink-0 rounded px-1.5 py-1 text-center text-[10px] font-bold ${method === "GET" ? "bg-sky-950 text-sky-300" : method === "DELETE" ? "bg-rose-950 text-rose-300" : "bg-indigo-950 text-indigo-300"}`}>
                {method}
              </span>
              <code className="break-all text-[11px] text-slate-200">{path}</code>
            </div>
            <span className="text-[10px] text-slate-400 sm:flex-1">{description}</span>
            <span className="text-[10px] text-slate-500">{permission}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-950/55 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-slate-300">Request URL</p>
            <CopyButton value={`${API_BASE}${basePath}`} />
          </div>
          <code className="break-all text-xs text-slate-200">{API_BASE}{basePath}</code>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-950/55 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-slate-300">Create/update JSON body</p>
            <CopyButton value={bodyJson} />
          </div>
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md bg-slate-950 p-3 text-[11px] leading-relaxed text-slate-200">{bodyJson}</pre>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-slate-800/45 p-3 text-[11px] leading-relaxed text-slate-300">
        <KeyRound className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-300" />
        <span>Send a valid JWT as <code className="text-slate-100">Authorization: Bearer &lt;token&gt;</code>. The token also needs the permission shown for the endpoint.</span>
      </div>
    </section>
  );
}
