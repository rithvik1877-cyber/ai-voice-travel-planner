# Trip Budget Planner

A lightweight, responsive travel-cost planner. It helps travellers estimate shared and per-person expenses, add a contingency buffer, and understand the cost per traveller and per day.

## Try it

Open `index.html` through a local static server (ES modules are used):

```bash
npx serve .
```

Then visit `/budget-planner/` in your browser. No API key, framework, build step, or third-party runtime dependency is required.

## Cost model

| Input | How it is used |
| --- | --- |
| Transport | One shared trip cost |
| Accommodation | One shared trip cost |
| Food | Cost per person per day × travellers × days |
| Activities | Cost per person × travellers |
| Other | One shared trip cost |
| Contingency | Percentage buffer applied to the subtotal |

The calculator reports the subtotal, contingency, total, total per traveller, and total per trip day. All inputs are interpreted in the currency selected in the interface; currency selection changes formatting, not exchange rates.

## Run tests

Requires Node.js 18 or newer:

```bash
node --test budget-planner/budget.test.js
```

## Design decisions

- Calculation logic is a pure JavaScript module, separate from the interface.
- Invalid negative, non-finite, fractional-day, and zero-person inputs are rejected.
- The interface recalculates as the user edits inputs.
- The app makes no claim that estimates are live prices.

## Scope and next steps

This is a planning estimator, not a booking engine. Potential follow-ups include destination-specific presets, saved itineraries, and verified price integrations.
