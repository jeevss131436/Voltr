import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { AppShell } from "@/components/layout/AppShell";
import { sampleChargers } from "@/lib/fixtures/sample-chargers";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const renderShell = () =>
  render(
    <AppShell
      isSample
      initialResults={{ status: "success", chargers: sampleChargers }}
    />,
  );

const card = (name: RegExp) => screen.getByRole("button", { name });
const heading = (name: string) => screen.queryByRole("heading", { name });
const preview = (value: string) =>
  fireEvent.change(screen.getByLabelText("Preview state"), { target: { value } });

describe("selecting a station", () => {
  it("shows its details, and another selection replaces them", () => {
    renderShell();

    fireEvent.click(card(/complete record/));
    expect(heading("Sample Station: complete record")).not.toBeNull();
    expect(screen.getByText(/does not indicate whether a plug/)).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /Back to results/ }));
    expect(document.activeElement).toBe(card(/complete record/));

    fireEvent.click(card(/Unnamed charging station/));
    expect(heading("Unnamed charging station")).not.toBeNull();
    expect(heading("Sample Station: complete record")).toBeNull();
    expect(screen.getByText("Address not provided")).not.toBeNull();
    expect(screen.getByText("Power not provided")).not.toBeNull();
    expect(screen.getByText(/Not from Open Charge Map/)).not.toBeNull();
  });
});

describe("result states", () => {
  it("keeps loading, empty and error distinct", () => {
    renderShell();

    preview("loading");
    expect(screen.getByRole("status").textContent).toContain("Loading stations");

    preview("empty");
    expect(screen.getByText("No stations found")).not.toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();

    preview("error");
    expect(screen.getByRole("alert").textContent).toContain("Charger search failed");
    expect(screen.queryByText("No stations found")).toBeNull();
  });
});

describe("sample data", () => {
  it("is shown and labeled in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    render(<Home />);
    expect(screen.getByText("Sample data.")).not.toBeNull();
    expect(card(/complete record/)).not.toBeNull();
  });

  it("never appears in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    render(<Home />);
    expect(screen.queryByText(/Sample/)).toBeNull();
    expect(screen.getByText("Charger data isn't connected yet")).not.toBeNull();
  });
});
