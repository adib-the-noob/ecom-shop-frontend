import { UserError } from "./money";

/** A refusal from the backend, with its first message. */
export class ApiError extends UserError {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/** The first message in an error answer: {"attributes": [{}, {"value": ["Too long."]}]} becomes "Value: Too long." */
export function firstMessage(body: unknown, field = ""): string | undefined {
  if (typeof body === "string") {
    const label = field.replaceAll("_", " ");
    return label ? `${label[0].toUpperCase()}${label.slice(1)}: ${body}` : body;
  }
  if (typeof body !== "object" || body === null) return;
  for (const [key, value] of Object.entries(body)) {
    const isField = !Array.isArray(body) && key !== "detail" && key !== "non_field_errors";
    const message = firstMessage(value, isField ? key : field);
    if (message) return message;
  }
}

/** "http://backend/uploads/products/a.png" becomes "products/a.png". next.config.ts passes those addresses on. */
export const fileOf = (url: string) => new URL(url).pathname.replace("/uploads/", "");

/** Null when the backend has no such record. */
export const orNotFound = <T>(request: Promise<T>) =>
  request.catch((error) => {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  });

/** Calls the Django backend from the server. An object is sent as JSON, a FormData as a form with files. */
export async function api<T>(
  path: string,
  options: { method?: string; body?: FormData | Record<string, unknown>; token?: string } = {},
): Promise<T> {
  const { body, token } = options;
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (body && !(body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${process.env.API_URL}/api/${path}`, {
    method: options.method ?? (body ? "POST" : "GET"),
    headers,
    body: body instanceof FormData ? body : body && JSON.stringify(body),
    cache: "no-store",
  }).catch(() => {
    throw new UserError("The server can't be reached. Try again in a moment.");
  });
  if (response.status >= 500) throw new UserError("Something went wrong on the server. Try again in a moment.");
  // An address the backend doesn't know is answered with a web page.
  const answer = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(firstMessage(answer) ?? "That didn't work.", response.status);
  return answer;
}
