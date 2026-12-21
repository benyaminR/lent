import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";

import RootLayout from "../../app/_layout";
import LoanDetailScreen from "../../app/loans/[id]";

const outstanding = {
  id: "3f1c2a4e-8b7d-4c5e-9f6a-1b2c3d4e5f60",
  item: "Drill",
  borrower: "Sam",
  lentOn: "2026-12-01",
  dueOn: "2026-12-15",
  note: "with bits",
  returnedOn: null,
  createdAt: "2026-12-01T10:00:00.000Z",
};

function response(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) };
}

function mockFetch(...responses: { status: number; body: unknown }[]) {
  const fetchMock = jest.fn();
  for (const { status, body } of responses) {
    fetchMock.mockResolvedValueOnce(response(status, body));
  }
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

function renderDetail() {
  return renderRouter({ _layout: RootLayout, "loans/[id]": LoanDetailScreen }, { initialUrl: "/loans/abc" });
}

describe("loan detail route", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("loads the loan by id and shows its details and a Mark returned button", async () => {
    const fetchMock = mockFetch({ status: 200, body: outstanding });
    await renderDetail();

    expect(await screen.findByText("Drill")).toBeOnTheScreen();
    expect(screen.getByText("Borrower: Sam")).toBeOnTheScreen();
    expect(screen.getByText("Lent on 2026-12-01")).toBeOnTheScreen();
    expect(screen.getByText("Due on 2026-12-15")).toBeOnTheScreen();
    expect(screen.getByText("with bits")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Mark returned" })).toBeOnTheScreen();
    expect(screen.queryByText(/Returned on/)).toBeNull();
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe("http://localhost:3000/loans/abc");
  });

  it("hides Due on and the note when they are not set", async () => {
    mockFetch({ status: 200, body: { ...outstanding, dueOn: null, note: null } });
    await renderDetail();

    await screen.findByText("Drill");
    expect(screen.queryByText(/Due on/)).toBeNull();
    expect(screen.queryByText("with bits")).toBeNull();
  });

  it("POSTs the return when Mark returned is pressed, then shows Returned on and hides the button", async () => {
    const fetchMock = mockFetch(
      { status: 200, body: outstanding },
      { status: 200, body: { ...outstanding, returnedOn: "2026-12-21" } },
    );
    await renderDetail();
    await screen.findByText("Drill");

    await fireEvent.press(screen.getByRole("button", { name: "Mark returned" }));

    expect(await screen.findByText("Returned on 2026-12-21")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Mark returned" })).toBeNull();
    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(url).toBe("http://localhost:3000/loans/abc/return");
    expect(init.method).toBe("POST");
  });

  it("shows Returned on and no button for a returned loan", async () => {
    mockFetch({ status: 200, body: { ...outstanding, returnedOn: "2026-12-18" } });
    await renderDetail();

    expect(await screen.findByText("Returned on 2026-12-18")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Mark returned" })).toBeNull();
  });

  it("shows Loan not found on a 404", async () => {
    mockFetch({ status: 404, body: { error: "not_found", message: "Loan not found" } });
    await renderDetail();

    expect(await screen.findByText("Loan not found")).toBeOnTheScreen();
  });

  it("shows Could not load loan on any other error", async () => {
    mockFetch({ status: 500, body: null });
    await renderDetail();

    expect(await screen.findByText("Could not load loan")).toBeOnTheScreen();
  });

  it("shows Could not mark returned when the return call fails and keeps the button", async () => {
    mockFetch(
      { status: 200, body: outstanding },
      { status: 500, body: null },
    );
    await renderDetail();
    await screen.findByText("Drill");

    await fireEvent.press(screen.getByRole("button", { name: "Mark returned" }));

    expect(await screen.findByText("Could not mark returned")).toBeOnTheScreen();
    await waitFor(() => expect(screen.getByRole("button", { name: "Mark returned" })).toBeOnTheScreen());
    expect(screen.queryByText(/Returned on/)).toBeNull();
  });
});
