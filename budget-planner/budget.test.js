import test from "node:test";
import assert from "node:assert/strict";
import { calculateTripBudget } from "./budget.js";

test("calculates shared and per-person trip costs", () => {
  const result = calculateTripBudget({
    days: 3,
    travelers: 2,
    contingencyPercent: 10,
    costs: {
      transport: 4000,
      accommodation: 6000,
      foodPerPersonPerDay: 500,
      activitiesPerPerson: 1000,
      miscellaneous: 500,
    },
  });

  assert.deepEqual(result.breakdown, {
    transport: 4000,
    accommodation: 6000,
    food: 3000,
    activities: 2000,
    miscellaneous: 500,
  });
  assert.equal(result.subtotal, 15500);
  assert.equal(result.contingency, 1550);
  assert.equal(result.total, 17050);
  assert.equal(result.perTraveler, 8525);
  assert.equal(result.perDay, 17050 / 3);
});

test("supports zero costs and no contingency", () => {
  const result = calculateTripBudget({
    days: 1,
    travelers: 1,
    contingencyPercent: 0,
  });
  assert.equal(result.total, 0);
  assert.equal(result.perTraveler, 0);
});

test("rejects invalid trip duration and group size", () => {
  assert.throws(() => calculateTripBudget({ days: 0, travelers: 1 }), RangeError);
  assert.throws(() => calculateTripBudget({ days: 2.5, travelers: 1 }), RangeError);
  assert.throws(() => calculateTripBudget({ days: 2, travelers: 0 }), RangeError);
});

test("rejects invalid costs and contingency", () => {
  assert.throws(() => calculateTripBudget({
    days: 2, travelers: 1, costs: { transport: -1 },
  }), RangeError);
  assert.throws(() => calculateTripBudget({
    days: 2, travelers: 1, contingencyPercent: 101,
  }), RangeError);
});
