import { describe, expect, it, vi } from "vitest";
import { SingleFlightRefreshGuard } from "./single-flight-refresh-guard";

describe("SingleFlightRefreshGuard", () => {
  it("runs one refresh for simultaneous callers and shares the result", async () => {
    const guard = new SingleFlightRefreshGuard();
    const doRefresh = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          setTimeout(() => resolve("access-token"), 0);
        }),
    );

    const results = await Promise.all([
      guard.refresh(doRefresh),
      guard.refresh(doRefresh),
      guard.refresh(doRefresh),
      guard.refresh(doRefresh),
      guard.refresh(doRefresh),
    ]);

    expect(doRefresh).toHaveBeenCalledOnce();
    expect(results).toEqual([
      "access-token",
      "access-token",
      "access-token",
      "access-token",
      "access-token",
    ]);
  });

  it("resets after a successful refresh", async () => {
    const guard = new SingleFlightRefreshGuard();
    const doRefresh = vi.fn<() => Promise<string>>()
      .mockResolvedValueOnce("first-token")
      .mockResolvedValueOnce("second-token");

    await expect(guard.refresh(doRefresh)).resolves.toBe("first-token");
    await expect(guard.refresh(doRefresh)).resolves.toBe("second-token");

    expect(doRefresh).toHaveBeenCalledTimes(2);
  });

  it("propagates refresh errors and resets for the next call", async () => {
    const guard = new SingleFlightRefreshGuard();
    const refreshError = new Error("Refresh failed");
    const doRefresh = vi.fn<() => Promise<string>>()
      .mockRejectedValueOnce(refreshError)
      .mockResolvedValueOnce("recovered-token");

    await expect(guard.refresh(doRefresh)).rejects.toThrow(refreshError);
    await expect(guard.refresh(doRefresh)).resolves.toBe("recovered-token");

    expect(doRefresh).toHaveBeenCalledTimes(2);
  });
});
