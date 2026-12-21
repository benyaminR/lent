import { renderRouter, screen } from "expo-router/testing-library";

import RootLayout from "../../app/_layout";
import HomeScreen from "../../app/index";

describe("home route", () => {
  it("renders the title Lent", async () => {
    await renderRouter({ _layout: RootLayout, index: HomeScreen }, { initialUrl: "/" });

    expect(await screen.findByText("Lent")).toBeOnTheScreen();
  });
});
