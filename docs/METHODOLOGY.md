# Methodology

All figures are synthetic or calculated from stated assumptions. Money is in illustrative US dollars.

## Data

`src/data/dataset.js` creates five consecutive 90-day periods for one paid and six owned channels. Each channel has an authored starting volume, a growth rate, a cost and a cost growth rate. A fixed seed adds small variations. No external data is imported.

## Acquisition mix

- Index = buyers in the period ÷ all buyers in the first period × 100.
- Paid share = paid buyers ÷ all buyers. Owned share is the rest.
- Cost per paid buyer = paid spend ÷ paid buyers. Averages are always ratios of totals.

## Channel ranking

RICE = reach × impact × confidence ÷ effort.

- Reach: extra buyers in 90 days, from the last period's volume and an assumed uplift.
- Impact: a score from 0.25 to 3 read from a fixed table. The table uses contribution per dollar of cost, so nobody can set the impact of a favorite channel by hand.
- Confidence: a judgment from 0 to 1.
- Effort: team sprints.

## Referral pilot

1. Exposed members = eligible members × exposure.
2. Invitations = exposed members × participation × invitations per member.
3. Attributed purchases = invitations × conversion.
4. New purchases = attributed purchases × share that is truly new.
5. Full cost = reward × attributed purchases + monthly cost + build cost.
6. Return = (contribution × new purchases − full cost) ÷ full cost.

The break-even share is the share of new purchases where the return is zero. Expansion needs a return of at least 25%.

## Experiment

The appendix calculates the sample for two equal groups with a two-sided test at 5% significance and 80% power. A real test would also need duplicate control, abuse checks and a fixed end date.

## How to read the evidence

- **Synthetic observation:** can be recalculated from the generated data.
- **Assumption:** an input chosen for the study.
- **Hypothesis:** a possible explanation that needs a test.
- **Recommendation:** a next step to consider.

None of these describes a real company or a measured commercial result.
