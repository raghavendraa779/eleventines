import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import * as ipc from "./lib/ipc";

vi.mock("./lib/ipc", () => ({
  getEventCount: vi.fn(),
  recordSystemPing: vi.fn(),
}));

describe("App (M0 Spine)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("displays the live SQLite event count and records a test ping on click", async () => {
    vi.mocked(ipc.getEventCount).mockResolvedValue({
      eventCount: 1,
      lastHlcTimestamp: "0001797512648000-000000-dev",
      lastPingSource: "boot",
      lastPingAt: "2026-12-17T13:04:08.000Z",
    });

    vi.mocked(ipc.recordSystemPing).mockResolvedValue({
      eventCount: 2,
      lastHlcTimestamp: "0001797512650000-000000-dev",
      lastPingSource: "manual",
      lastPingAt: "2026-12-17T13:04:10.000Z",
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("event-count")).toHaveTextContent("1");
    });

    fireEvent.click(screen.getByRole("button", { name: "Send Test Ping" }));

    await waitFor(() => {
      expect(ipc.recordSystemPing).toHaveBeenCalledWith("manual");
      expect(screen.getByTestId("event-count")).toHaveTextContent("2");
    });
  });
});
