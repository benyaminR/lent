import { fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { Text } from "react-native";

import RootLayout from "../../app/_layout";
import HomeScreen from "../../app/index";
import NewLoanScreen from "../../app/loans/new";

const saved = {
  id: "3f1c2a4e-8b7d-4c5e-9f6a-1b2c3d4e5f60",
  item: "Drill",
  borrower: "Sam",
  lentOn: "2026-12-01",
  dueOn: null,
  note: null,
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

function HomeStub() {
  return <Text>Home stub</Text>;
}

async function fill(label: string, text: string) {
  await fireEvent.changeText(screen.getByLabelText(label), text);
}

describe("new loan route", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  it("prefills Lent on with today as YYYY-MM-DD", async () => {
    jest.useFakeTimers({ now: new Date(2026, 2, 7, 12, 0, 0), advanceTimers: true });
    mockFetch();
    await renderRouter({ _layout: RootLayout, index: HomeStub, "loans/new": NewLoanScreen }, { initialUrl: "/loans/new" });

    expect(await screen.findByLabelText("Lent on")).toHaveDisplayValue("2026-03-07");
  });

  it("shows a validation message for an empty Item and makes no fetch call", async () => {
    const fetchMock = mockFetch();
    await renderRouter({ _layout: RootLayout, index: HomeStub, "loans/new": NewLoanScreen }, { initialUrl: "/loans/new" });
    await screen.findByLabelText("Item");

    await fill("Borrower", "Sam");
    await fireEvent.press(screen.getByText("Save"));

    expect(await screen.findByText("Item is required")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows a validation message when Due on is before Lent on", async () => {
    const fetchMock = mockFetch();
    await renderRouter({ _layout: RootLayout, index: HomeStub, "loans/new": NewLoanScreen }, { initialUrl: "/loans/new" });
    await screen.findByLabelText("Item");

    await fill("Item", "Drill");
    await fill("Borrower", "Sam");
    await fill("Lent on", "2026-12-01");
    await fill("Due on", "2026-11-01");
    await fireEvent.press(screen.getByText("Save"));

    expect(await screen.findByText("Due on must not be before lent on")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("POSTs the entered values without empty optionals, goes back, and the list reloads", async () => {
    const fetchMock = mockFetch(
      { status: 200, body: { loans: [] } },
      { status: 201, body: saved },
      { status: 200, body: { loans: [saved] } },
    );
    await renderRouter({ _layout: RootLayout, index: HomeScreen, "loans/new": NewLoanScreen }, { initialUrl: "/" });
    await screen.findByText("Nothing lent out");
    await fireEvent.press(screen.getByText("Add loan"));
    await screen.findByLabelText("Item");

    await fill("Item", " Drill ");
    await fill("Borrower", "Sam");
    await fill("Lent on", "2026-12-01");
    await fireEvent.press(screen.getByText("Save"));

    await waitFor(() => expect(screen).toHavePathname("/"));
    expect(await screen.findByText("Drill")).toBeOnTheScreen();
    const [url, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(url).toBe("http://localhost:3000/loans");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({ item: "Drill", borrower: "Sam", lentOn: "2026-12-01" });
    expect(fetchMock.mock.calls[2]?.[0]).toBe("http://localhost:3000/loans?status=outstanding");
  });

  it("includes Due on and Note when they are filled", async () => {
    const fetchMock = mockFetch({ status: 201, body: { ...saved, dueOn: "2026-12-10", note: "with bits" } });
    await renderRouter({ _layout: RootLayout, index: HomeStub, "loans/new": NewLoanScreen }, { initialUrl: "/loans/new" });
    await screen.findByLabelText("Item");

    await fill("Item", "Drill");
    await fill("Borrower", "Sam");
    await fill("Lent on", "2026-12-01");
    await fill("Due on", "2026-12-10");
    await fill("Note", "with bits");
    await fireEvent.press(screen.getByText("Save"));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({
      item: "Drill",
      borrower: "Sam",
      lentOn: "2026-12-01",
      dueOn: "2026-12-10",
      note: "with bits",
    });
  });

  it("shows Could not save loan on a 500 and stays on the form", async () => {
    mockFetch({ status: 500, body: { error: "internal" } });
    await renderRouter({ _layout: RootLayout, index: HomeStub, "loans/new": NewLoanScreen }, { initialUrl: "/loans/new" });
    await screen.findByLabelText("Item");

    await fill("Item", "Drill");
    await fill("Borrower", "Sam");
    await fill("Lent on", "2026-12-01");
    await fireEvent.press(screen.getByText("Save"));

    expect(await screen.findByText("Could not save loan")).toBeOnTheScreen();
    expect(screen).toHavePathname("/loans/new");
  });
});
