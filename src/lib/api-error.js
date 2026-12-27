export function getApiErrorMessage(error, fallback = "Request failed. Please try again.") {
  if (typeof error === "string") {
    const message = error.trim();
    if (!message) return fallback;
    try {
      return getApiErrorMessage(JSON.parse(message), fallback);
    } catch {
      return message;
    }
  }

  if (!error || typeof error !== "object") return fallback;
  if (error.code === 503 || error.status === "UNAVAILABLE") {
    return "The AI service is temporarily experiencing high demand. Please try again shortly.";
  }
  if (error.error !== undefined) {
    const nestedMessage = getApiErrorMessage(error.error, fallback);
    if (nestedMessage !== fallback) return nestedMessage;
  }
  if (typeof error.message === "string" && error.message.trim()) return error.message;
  return fallback;
}
