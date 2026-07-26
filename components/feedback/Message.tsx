interface MessageProps {
  title: string;
  body: string;
  tone?: "neutral" | "error";
}

/**
 * The empty, loading and error states share one layout, so they share one
 * component — three near-identical files would be the same thing written out
 * three times.
 */
export function Message({ title, body, tone = "neutral" }: MessageProps) {
  const isError = tone === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`rounded-3xl border border-dashed px-6 py-12 text-center
                  ${isError ? "border-red-300 bg-red-50" : "border-line bg-surface/60"}`}
    >
      <p className={`font-semibold ${isError ? "text-red-700" : "text-ink"}`}>{title}</p>
      <p className={`mt-1 text-sm ${isError ? "text-red-600" : "text-ink-soft"}`}>{body}</p>
    </div>
  );
}
