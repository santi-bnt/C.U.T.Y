import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "../state/Locale";
import DigitalTwin from "./DigitalTwin";

afterEach(cleanup);

describe("digital twin section", () => {
  it("answers a typed greeting and logs the robot states", async () => {
    render(
      <LocaleProvider>
        <DigitalTwin />
      </LocaleProvider>,
    );
    const input = screen.getByLabelText("Message for C.U.T.Y");
    fireEvent.change(input, { target: { value: "hello" } });
    fireEvent.submit(input.closest("form")!);
    expect(screen.getByText("hello")).toBeTruthy();
    expect(
      await screen.findByText(/Hi!|Hello!|Hey there!/, {}, { timeout: 3000 }),
    ).toBeTruthy();
    expect(screen.getByText("[CUTY] STATE -> THINKING")).toBeTruthy();
    expect(screen.getByText("[MOTION] gesture wave")).toBeTruthy();
  });
});
