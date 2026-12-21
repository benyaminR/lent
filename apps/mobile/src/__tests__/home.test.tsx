import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { Text } from "react-native";

import RootLayout from "../../app/_layout";
import HomeScreen from "../../app/index";

const drill = {
  id: "3f1c2a4e-8b7d-4c5e-9f6a-1b2c3d4e5f60",
  item: "Drill",
  borrower: "Sam",
  lentOn: "2026-12-01",
  dueOn: null,
  note: null,
  returnedOn: null,
  createdAt: "2026-12-01T10:00:00.000Z",
};

const book = {
  id: "8a2b3c4d-1e2f-4a5b-8c6d-7e8f9a0b1c2d",
  item: "Book",
  borrower: "Ana",
  lentOn: "2026-11-20",
  dueOn: "2026-12-20",
  note: null,
  returnedOn: "2026-11-30",
  createdAt: "2026-11-20T10:00:00.000Z",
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

function requestedUrls(fetchMock: jest.Mock): string[] {
  return fetchMock.mock.calls.map((call: unknown[]) => String(call[0]));
}

function NewLoanStub() {
  return <Text>New loan stub</Text>;
}

function BorrowersStub() {
  return <Text>Borrowers stub</Text>;
}

function renderHome() {
  return renderRouter(
    { _layout: RootLayout, index: HomeScreen, "loans/new": NewLoanStub, borrowers: BorrowersStub },
    { initialUrl: "/" },
  );
}

describe("home route", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("renders the title Lent", async () => {
    mockFetch({ status: 200, body: { loans: [] } });
    await renderHome();

    expect(await screen.findByText("Lent")).toBeOnTheScreen();
  });

  it("requests outstanding loans by default and shows a row per loan", async () => {
    const fetchMock = mockFetch({ status: 200, body: { loans: [drill, book] } });
    await renderHome();

    expect(await screen.findByText("Drill")).toBeOnTheScreen();
    expect(screen.getByText("Sam")).toBeOnTheScreen();
    expect(screen.getByText("2026-12-01")).toBeOnTheScreen();
    expect(screen.getByText("Book")).toBeOnTheScreen();
    expect(screen.getByText("Ana")).toBeOnTheScreen();
    expect(screen.getByTestId(`loan-row-${drill.id}`)).toBeOnTheScreen();
    expect(requestedUrls(fetchMock)[0]).toBe("http://localhost:3000/loans?status=outstanding");
  });

  it("shows Returned only on returned loans", async () => {
    mockFetch({ status: 200, body: { loans: [drill, book] } });
    await renderHome();

    await screen.findByText("Drill");
    expect(screen.getByTestId(`loan-row-${book.id}`)).toHaveTextContent(/Returned/);
    expect(screen.getByTestId(`loan-row-${drill.id}`)).not.toHaveTextContent(/Returned/);
  });

  it("shows Nothing lent out for an empty list", async () => {
    mockFetch({ status: 200, body: { loans: [] } });
    await renderHome();

    expect(await screen.findByText("Nothing lent out")).toBeOnTheScreen();
  });

  it("shows Could not load loans on a 500 and refetches when Retry is pressed", async () => {
    const fetchMock = mockFetch(
      { status: 500, body: { error: "internal" } },
      { status: 200, body: { loans: [drill] } },
    );
    await renderHome();

    expect(await screen.findByText("Could not load loans")).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("Retry"));

    expect(await screen.findByText("Drill")).toBeOnTheScreen();
    expect(screen.queryByText("Could not load loans")).toBeNull();
    expect(requestedUrls(fetchMock)).toEqual([
      "http://localhost:3000/loans?status=outstanding",
      "http://localhost:3000/loans?status=outstanding",
    ]);
  });

  it("requests status=returned when Returned is pressed and status=all when All is pressed", async () => {
    const fetchMock = mockFetch(
      { status: 200, body: { loans: [drill] } },
      { status: 200, body: { loans: [book] } },
      { status: 200, body: { loans: [drill, book] } },
    );
    await renderHome();
    await screen.findByText("Drill");

    await fireEvent.press(screen.getByRole("button", { name: "Returned" }));
    expect(await screen.findByText("Book")).toBeOnTheScreen();
    await waitFor(() => expect(screen.queryByText("Drill")).toBeNull());

    await fireEvent.press(screen.getByRole("button", { name: "All" }));
    expect(await screen.findByText("Drill")).toBeOnTheScreen();
    expect(requestedUrls(fetchMock)).toEqual([
      "http://localhost:3000/loans?status=outstanding",
      "http://localhost:3000/loans?status=returned",
      "http://localhost:3000/loans?status=all",
    ]);
  });

  it("navigates to /loans/new when Add loan is pressed", async () => {
    mockFetch({ status: 200, body: { loans: [] } });
    await renderHome();
    await screen.findByText("Nothing lent out");

    await fireEvent.press(screen.getByText("Add loan"));

    expect(await screen.findByText("New loan stub")).toBeOnTheScreen();
    expect(screen).toHavePathname("/loans/new");
  });

  it("navigates to /borrowers when Borrowers is pressed", async () => {
    mockFetch({ status: 200, body: { loans: [] } });
    await renderHome();
    await screen.findByText("Nothing lent out");

    await fireEvent.press(screen.getByText("Borrowers"));

    expect(await screen.findByText("Borrowers stub")).toBeOnTheScreen();
    expect(screen).toHavePathname("/borrowers");
  });
});
