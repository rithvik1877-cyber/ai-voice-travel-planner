import test from "node:test";
import assert from "node:assert/strict";
import { calculateTripBudget } from "./budget.js";

test("applies the maximum allowed contingency exactly once", () => {
  const result = calculateTripBudget({
    days: 2,
    travelers: 2,
    contingencyPercent: 100,
    costs: {
      transport: 100,
      accommodation: 50,
      foodPerPersonPerDay: 10,
      activitiesPerPerson: 20,
      miscellaneous: 5,
    },
  });

  assert.equal(result.subtotal, 215);
  assert.equal(result.contingency, 215);
  assert.equal(result.total, 430);
  assert.equal(result.perTraveler, 215);
  assert.equal(result.perDay, 215);
});

test("supports fractional monetary amounts without rounding internally", () => {
  const result = calculateTripBudget({
    days: 3,
    travelers: 2,
    contingencyPercent: 5,
    costs: {
      transport: 12.5,
      accommodation: 20.25,
      foodPerPersonPerDay: 3.75,
      activitiesPerPerson: 1.1,
      miscellaneous: 0.05,
    },
  });

  assert.equal(result.breakdown.food, 22.5);
  assert.equal(result.subtotal, 57.5);
  assert.equal(result.contingency, 2.875);
  assert.equal(result.total, 60.375);
});

test("treats omitted optional cost categories as zero", () => {
  const result = calculateTripBudget({
    days: 4,
    travelers: 3,
    costs: { foodPerPersonPerDay: 100 },
  });

  assert.deepEqual(result.breakdown, {
    transport: 0,
    accommodation: 0,
    food: 1200,
    activities: 0,
    miscellaneous: 0,
  });
  assert.equal(result.total, 1320);
});

test("rejects non-finite values in every cost category", () => {
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
    for (const field of [
      "transport",
      "accommodation",
      "foodPerPersonPerDay",
      "activitiesPerPerson",
      "miscellaneous",
    ]) {
      assert.throws(
        () => calculateTripBudget({
          days: 1,
          travelers: 1,
          costs: { [field]: value },
        }),
        RangeError,
        `${field} should reject ${value}`,
      );
    }
  }
});

test("rejects non-finite contingency values", () => {
  for (const contingencyPercent of [
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ]) {
    assert.throws(
      () => calculateTripBudget({ days: 1, travelers: 1, contingencyPercent }),
      RangeError,
    );
  }
});

test("returns immutable results and a separately immutable breakdown", () => {
  const result = calculateTripBudget({
    days: 1,
    travelers: 1,
    costs: { transport: 100 },
  });

  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.breakdown), true);
  assert.throws(() => {
    result.total = 0;
  }, TypeError);
  assert.throws(() => {
    result.breakdown.transport = 0;
  }, TypeError);
});
