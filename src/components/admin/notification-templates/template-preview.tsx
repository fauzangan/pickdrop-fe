import type { PreviewResult } from "@/types/notification-templates";

// Renders the server-rendered preview. The HTML body goes inside a sandboxed
// iframe (sandbox="" — no allow-scripts) so any markup an editor types is isolated
// and scripts can't run: safe against stored-XSS without needing a sanitizer dep,
// and it mimics how an email client renders the body.
export function TemplatePreview({
  result,
  isPending,
  isError,
}: {
  result?: PreviewResult;
  isPending: boolean;
  isError: boolean;
}) {
  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Pratinjau</p>

      {isError ? (
        <p className="text-sm text-red-600">Gagal membuat pratinjau.</p>
      ) : !result ? (
        <p className="text-sm text-zinc-500">{isPending ? "Memuat pratinjau…" : "—"}</p>
      ) : (
        <div className={isPending ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
            <div className="border-b border-zinc-200 px-3 py-2 dark:border-zinc-800">
              <p className="text-xs text-zinc-400">Subjek</p>
              <p className="text-sm font-medium">{result.subject}</p>
            </div>
            <iframe
              title="Pratinjau email"
              sandbox=""
              srcDoc={result.bodyHtml}
              className="h-64 w-full rounded-b-lg bg-white"
            />
          </div>

          <div className="mt-3">
            <p className="mb-1 text-xs text-zinc-400">Versi teks polos</p>
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap rounded-md bg-zinc-50 p-3 text-xs text-zinc-600 dark:bg-zinc-900 dark:text-zinc-300">
              {result.bodyText}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
