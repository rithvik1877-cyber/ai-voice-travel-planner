/**
 * Pure helpers for estimating a trip budget.
 * All monetary values are expressed in the currency selected by the user.
 */

export const DEFAULT_COSTS = Object.freeze({
  transport: 0,
  accommodation: 0,
  foodPerPersonPerDay: 0,
  activitiesPerPerson: 0,
  miscellaneous: 0,
});

const toNonNegativeNumber = (value, field) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) {
    throw new RangeError(`${field} must be a finite, non-negative number`);
  }
  return number;
};

const toPositiveInteger = (value, field) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new RangeError(`${field} must be a positive integer`);
  }
  return number;
};

/**
 * Estimate the total cost of a trip and split it per traveller.
 *
 * @param {object} input
 * @param {number} input.days Number of travel days.
 * @param {number} input.travelers Number of travellers.
 * @param {number} input.contingencyPercent Safety buffer, from 0 to 100.
 * @param {object} input.costs Cost assumptions (see DEFAULT_COSTS).
 */
export function calculateTripBudget({
  days,
  travelers,
  contingencyPercent = 10,
  costs = DEFAULT_COSTS,
}) {
  const tripDays = toPositiveInteger(days, "days");
  const people = toPositiveInteger(travelers, "travelers");
  const buffer = toNonNegativeNumber(contingencyPercent, "contingencyPercent");

  if (buffer > 100) {
    throw new RangeError("contingencyPercent must not exceed 100");
  }

  const transport = toNonNegativeNumber(costs.transport ?? 0, "transport");
  const accommodation = toNonNegativeNumber(costs.accommodation ?? 0, "accommodation");
  const food = toNonNegativeNumber(costs.foodPerPersonPerDay ?? 0, "foodPerPersonPerDay");
  const activities = toNonNegativeNumber(costs.activitiesPerPerson ?? 0, "activitiesPerPerson");
  const miscellaneous = toNonNegativeNumber(costs.miscellaneous ?? 0, "miscellaneous");

  const breakdown = {
    transport,
    accommodation,
    food: food * people * tripDays,
    activities: activities * people,
    miscellaneous,
  };

  const subtotal = Object.values(breakdown).reduce((sum, amount) => sum + amount, 0);
  const contingency = subtotal * (buffer / 100);
  const total = subtotal + contingency;

  return Object.freeze({
    days: tripDays,
    travelers: people,
    currency: "user-selected",
    breakdown: Object.freeze(breakdown),
    subtotal,
    contingencyPercent: buffer,
    contingency,
    total,
    perTraveler: total / people,
    perDay: total / tripDays,
  });
}
