/**
 * Turn whatever an API sent back as an "error" into a plain string.
 *
 * Servers, proxies and Vercel return errors as a string OR as an object such as
 * `{ code, message }`. Rendering that object as a React child throws
 * "Minified React error #31" and blanks the whole page, so every place that
 * puts an API error into state or `new Error(...)` should go through here.
 */
export function toErrorMessage(value, fallback = "Something went wrong.") {
  if (value == null || value === "") return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (value instanceof Error) return value.message || fallback;
  if (typeof value === "object") {
    if (typeof value.message === "string" && value.message) return value.message;
    if (typeof value.error === "string" && value.error) return value.error;
    if (value.error && typeof value.error === "object") {
      return toErrorMessage(value.error, fallback);
    }
    if (typeof value.code === "string" && value.code) return value.code;
  }
  return fallback;
}
