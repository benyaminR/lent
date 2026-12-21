import { HealthResponse } from "@lent/shared";
import { ApiRequestError, request } from "../http";

function mockFetch(status: number, body: unknown) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe("request", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("calls the API URL and returns the parsed body on 200", async () => {
    const fetchMock = mockFetch(200, { status: "ok" });

    const result = await request("/health", HealthResponse);

    expect(result).toEqual({ status: "ok" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe("http://localhost:3000/health");
  });

  it("throws ApiRequestError with the status and body on 500", async () => {
    const errorBody = { error: "internal", message: "boom" };
    mockFetch(500, errorBody);

    const failure = request("/health", HealthResponse);

    await expect(failure).rejects.toBeInstanceOf(ApiRequestError);
    await expect(failure).rejects.toMatchObject({ status: 500, body: errorBody });
  });
});
