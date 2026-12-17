import { describe, expect, it } from "vitest";
import {
  addMonths,
  currentMonthKey,
  dateToMonthKey,
  formatMonth,
  isMonthKey,
  monthKeyToDate,
} from "./month";

describe("month keys", () => {
  it("validates YYYY-MM", () => {
    expect(isMonthKey("2026-12")).toBe(true);
    expect(isMonthKey("2026-13")).toBe(false);
    expect(isMonthKey("2026-1")).toBe(false);
    expect(isMonthKey("2026-12-01")).toBe(false);
  });

  it("converts between keys and database dates", () => {
    expect(monthKeyToDate("2026-12")).toBe("2026-12-01");
    expect(dateToMonthKey("2026-12-01")).toBe("2026-12");
    expect(() => dateToMonthKey("2026-12-15")).toThrow();
  });

  it("adds and subtracts months across year boundaries", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2027-01", -1)).toBe("2026-12");
    expect(addMonths("2026-06", -6)).toBe("2025-12");
    expect(addMonths("2026-06", 0)).toBe("2026-06");
  });

  it("uses India time for the current month", () => {
    // 31 Dec 2026, 20:00 UTC is already 1 Jan 2027 in India.
    const now = new Date("2026-12-31T20:00:00Z");
    expect(currentMonthKey(now)).toBe("2027-01");
    expect(currentMonthKey(now, "UTC")).toBe("2026-12");
  });

  it("formats months for display", () => {
    expect(formatMonth("2026-12")).toBe("December 2026");
    expect(formatMonth("2026-12", "short")).toBe("Dec 2026");
  });
});
