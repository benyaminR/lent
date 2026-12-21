import { API_URL } from "../http";
import { createLoan, listLoans } from "../loans";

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

describe("loans API", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("createLoan POSTs JSON to /loans and returns the parsed Loan", async () => {
    const fetchMock = mockFetch(201, loan);
    const input = { item: "Drill", borrower: "Sam", lentOn: "2026-12-01" };

    const result = await createLoan(input);

    expect(result).toEqual(loan);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${API_URL}/loans`);
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/json" });
    expect(JSON.parse(init.body as string)).toEqual(input);
  });

  it("listLoans GETs /loans with the status and returns the loans", async () => {
    const fetchMock = mockFetch(200, { loans: [loan] });

    const result = await listLoans("outstanding");

    expect(result).toEqual([loan]);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit | undefined];
    expect(url).toBe(`${API_URL}/loans?status=outstanding`);
    expect(init?.method ?? "GET").toBe("GET");
  });

  it("listLoans rejects when the response does not match the schema", async () => {
    mockFetch(200, { loans: [{ ...loan, id: "nope" }] });

    await expect(listLoans("all")).rejects.toThrow();
  });
});
