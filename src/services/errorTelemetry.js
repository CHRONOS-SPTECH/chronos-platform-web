const env = import.meta.env || {};
const endpoint = env.VITE_ERROR_REPORT_URL?.trim();

const sanitizeMessage = (value) =>
  String(value || "Erro sem mensagem")
    .replace(/Bearer\s+[^\s,;]+/gi, "Bearer [redacted]")
    .replace(/\beyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\b/g, "[token redacted]")
    .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, "[email redacted]")
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[document redacted]")
    .replace(/\b\d{8,}\b/g, "[number redacted]")
    .slice(0, 300);

export function createErrorReportPayload(error, source = "window", occurredAt = new Date()) {
  return {
    source,
    name: sanitizeMessage(error?.name || "Error"),
    message: sanitizeMessage(error?.message || error),
    occurredAt: occurredAt.toISOString(),
  };
}

export function reportClientError(error, source = "window") {
  if (!endpoint || typeof fetch !== "function") return;

  fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(createErrorReportPayload(error, source)),
    credentials: "omit",
    keepalive: true,
    referrerPolicy: "no-referrer",
  }).catch(() => {});
}

export function installErrorTelemetry() {
  if (!endpoint || typeof window === "undefined") return () => {};

  const handleError = (event) => reportClientError(event.error || event.message, "window.error");
  const handleRejection = (event) => reportClientError(event.reason, "unhandledrejection");
  window.addEventListener("error", handleError);
  window.addEventListener("unhandledrejection", handleRejection);

  return () => {
    window.removeEventListener("error", handleError);
    window.removeEventListener("unhandledrejection", handleRejection);
  };
}
