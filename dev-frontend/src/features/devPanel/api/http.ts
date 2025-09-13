export class ApiError extends Error {
  status: number;
  statusText: string;
  body?: unknown;

  constructor(status: number, statusText: string, body?: unknown) {
    super(`${status} ${statusText}`);
    this.status = status;
    this.statusText = statusText;
    this.body = body;
    Object.setPrototypeOf(this, ApiError.prototype); // instanceof 안정성
  }
}

type FetchJSONOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
  credentials?: RequestCredentials; // 'include' etc.
};

export async function fetchJSON<T>(
    url: string,
    opts: FetchJSONOptions = {}
): Promise<T> {
  const {
    method = "GET",
    headers,
    body,
    credentials = "include" as RequestCredentials,
  } = opts;

  // GET/바디없음일 때 Content-Type 넣지 말기(불필요 preflight 방지)
  const init: RequestInit = {
    method,
    credentials,
    headers: {
      ...(headers ?? {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body
        ? { body: typeof body === "string" ? body : JSON.stringify(body) }
        : {}),
  };

  const res = await fetch(url, init);

  // 응답 바디 파싱 (가능하면 JSON 시도)
  let data: unknown = null;
  const text = await res.text().catch(() => "");
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) throw new ApiError(res.status, res.statusText, data);

  return data as T;
}