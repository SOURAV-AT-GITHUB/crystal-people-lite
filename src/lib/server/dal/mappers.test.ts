import { describe, expect, it } from "vitest";
import { toEmployee, toReview } from "./mappers";

describe("toEmployee", () => {
  it("maps columns and renames role to jobTitle", () => {
    expect(
      toEmployee({
        id: "e1",
        username: "ravi",
        name: "Ravi Kumar",
        role: "Cold Room Operator",
        department: "Warehouse Operations",
        is_manager: false,
      }),
    ).toEqual({
      id: "e1",
      username: "ravi",
      name: "Ravi Kumar",
      jobTitle: "Cold Room Operator",
      department: "Warehouse Operations",
      isManager: false,
    });
  });
});

describe("toReview", () => {
  const row = {
    id: "r1",
    employee_id: "e1",
    manager_id: "m1",
    review_month: "2026-11-01",
    output_quality: 4,
    attendance: 3,
    teamwork: 5,
    comment: "Solid month.",
    ai_check_status: "passed",
    created_at: "2026-11-28T04:30:00+00:00",
    updated_at: "2026-11-28T04:30:00+00:00",
  };

  it("maps the month and groups the scores", () => {
    const review = toReview(row);
    expect(review.month).toBe("2026-11");
    expect(review.scores).toEqual({ outputQuality: 4, attendance: 3, teamwork: 5 });
    expect(review.aiCheckStatus).toBe("passed");
  });

  it("drops unknown AI check statuses", () => {
    expect(toReview({ ...row, ai_check_status: "weird" }).aiCheckStatus).toBeNull();
    expect(toReview({ ...row, ai_check_status: null }).aiCheckStatus).toBeNull();
  });
});
