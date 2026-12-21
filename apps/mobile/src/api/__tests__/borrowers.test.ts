import { listBorrowers } from "../borrowers";
import { API_URL } from "../http";

function mockFetch(status: number, body: unknown) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe("borrowers API", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("listBorrowers GETs /borrowers and returns the parsed borrowers", async () => {
    const borrowers = [
      { name: "Sam", outstanding: 2, total: 3 },
      { name: "Alex", outstanding: 0, total: 1 },
    ];
    const fetchMock = mockFetch(200, { borrowers });

    const result = await listBorrowers();

    expect(result).toEqual(borrowers);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit | undefined];
    expect(url).toBe(`${API_URL}/borrowers`);
    expect(init?.method ?? "GET").toBe("GET");
  });

  it("listBorrowers rejects when the response does not match the schema", async () => {
    mockFetch(200, { borrowers: [{ name: "Sam", outstanding: -1, total: 3 }] });

    await expect(listBorrowers()).rejects.toThrow();
  });
});
