import { API_URL, ApiRequestError } from "../http";
import { getLoan, returnLoan } from "../loan-detail";

const loan = {
  id: "3f1c2a4e-8b7d-4c5e-9f6a-1b2c3d4e5f60",
  item: "Drill",
  borrower: "Sam",
  lentOn: "2026-12-01",
  dueOn: null,
  note: null,
  returnedOn: null,
  createdAt: "2026-12-01T10:00:00.000Z",
};

function mockFetch(status: number, body: unknown) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe("loan detail API", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("getLoan GETs /loans/:id and returns the parsed Loan", async () => {
    const fetchMock = mockFetch(200, loan);

    const result = await getLoan("abc");

    expect(result).toEqual(loan);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit | undefined];
    expect(url).toBe(`${API_URL}/loans/abc`);
    expect(init?.method ?? "GET").toBe("GET");
  });

  it("getLoan rejects with an ApiRequestError of status 404 for an unknown loan", async () => {
    mockFetch(404, { error: "not_found", message: "Loan not found" });

    await expect(getLoan("abc")).rejects.toMatchObject({ status: 404 });
    await expect(getLoan("abc")).rejects.toBeInstanceOf(ApiRequestError);
  });

  it("returnLoan POSTs an empty JSON object to /loans/:id/return and returns the parsed Loan", async () => {
    const returned = { ...loan, returnedOn: "2026-12-21" };
    const fetchMock = mockFetch(200, returned);

    const result = await returnLoan("abc");

    expect(result).toEqual(returned);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${API_URL}/loans/abc/return`);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(init.body as string)).toEqual({});
  });

  it("returnLoan sends the given returnedOn", async () => {
    const fetchMock = mockFetch(200, { ...loan, returnedOn: "2026-12-10" });

    await returnLoan("abc", { returnedOn: "2026-12-10" });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ returnedOn: "2026-12-10" });
  });
});
