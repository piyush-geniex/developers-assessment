export const API_BASE_URL = String(import.meta.env.VITE_API_URL ?? "").replace(
  /\/+$/,
  "",
);

export const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
  "Content-Type": "application/json",
});

export const parseError = async (
  response: Response,
  fallback: string,
): Promise<string> => {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") return body.detail;
    if (typeof body?.error === "string") return body.error;
  } catch {
    // ignore JSON parsing issues and use fallback message
  }
  return fallback;
};
