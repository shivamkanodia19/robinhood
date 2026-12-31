import { afterEach, expect, it, vi } from "vitest";
import { databaseFetch } from "./admin";

afterEach(() => vi.unstubAllGlobals());

it("answers a dead database once, then stops trying for a minute", async () => {
  const fetchMock = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
  vi.stubGlobal("fetch", fetchMock);
  expect((await databaseFetch("https://gone.example.com")).status).toBe(500);
  expect((await databaseFetch("https://gone.example.com")).status).toBe(500);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
