import { fireEvent, renderRouter, screen } from "expo-router/testing-library";

import RootLayout from "../../app/_layout";
import BorrowersScreen from "../../app/borrowers";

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

function requestedUrls(fetchMock: jest.Mock): string[] {
  return fetchMock.mock.calls.map((call: unknown[]) => String(call[0]));
}

function renderBorrowers() {
  return renderRouter({ _layout: RootLayout, borrowers: BorrowersScreen }, { initialUrl: "/borrowers" });
}

const borrowers = [
  { name: "Sam", outstanding: 2, total: 3 },
  { name: "Alex", outstanding: 0, total: 1 },
];

describe("borrowers route", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("renders the title Borrowers", async () => {
    mockFetch({ status: 200, body: { borrowers: [] } });
    await renderBorrowers();

    expect(await screen.findByText("Borrowers")).toBeOnTheScreen();
  });

  it("requests /borrowers and shows a row per borrower with its counts", async () => {
    const fetchMock = mockFetch({ status: 200, body: { borrowers } });
    await renderBorrowers();

    expect(await screen.findByText("Sam")).toBeOnTheScreen();
    expect(screen.getByText("2 out · 3 total")).toBeOnTheScreen();
    expect(screen.getByTestId("borrower-row-Sam")).toHaveTextContent(/2 out · 3 total/);
    expect(screen.getByTestId("borrower-row-Alex")).toHaveTextContent(/0 out · 1 total/);
    expect(requestedUrls(fetchMock)).toEqual(["http://localhost:3000/borrowers"]);
  });

  it("shows No borrowers yet for an empty list", async () => {
    mockFetch({ status: 200, body: { borrowers: [] } });
    await renderBorrowers();

    expect(await screen.findByText("No borrowers yet")).toBeOnTheScreen();
  });

  it("shows Could not load borrowers on a 500 and refetches when Retry is pressed", async () => {
    const fetchMock = mockFetch(
      { status: 500, body: { error: "internal" } },
      { status: 200, body: { borrowers } },
    );
    await renderBorrowers();

    expect(await screen.findByText("Could not load borrowers")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("Retry"));

    expect(await screen.findByText("Sam")).toBeOnTheScreen();
    expect(screen.queryByText("Could not load borrowers")).toBeNull();
    expect(requestedUrls(fetchMock)).toEqual([
      "http://localhost:3000/borrowers",
      "http://localhost:3000/borrowers",
    ]);
  });
});
