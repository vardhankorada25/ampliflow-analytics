# Campaign analytics for Ampliflow

[Open the live dashboard](https://ampliflow-analytics-vardhan.vercel.app/) · [Mobile preview](screenshots/mobile.png)

Which conversations still need attention? Open a funnel stage to see the people behind the number, find replies without a booked meeting and save a shortlist for review.

![Desktop campaign dashboard showing the outreach funnel and five campaigns](screenshots/desktop.png)

An independent UI concept inspired by the campaign analytics preview on [Ampliflow](https://ampliflow.in/). All people, campaigns and results are fictional. No accounts, backend or LinkedIn connection are required.

## Run

Use Node 22.12+ and npm. Run `npm ci`, then `npm run dev`. Run `npm run build` to type-check and create a self-contained dist/index.html. The file works offline and can also be served by a static host. Run `npm test` with Google Chrome installed to build and exercise both layouts using Playwright.

## Try the workflow

1. Start on Analytics with all campaigns and 30 days selected. Open Replied (356).
2. Choose Show replies without a meeting (300). A missing meeting does not necessarily mean a person wants a follow-up.
3. Bookmark two leads, select Saved and export the filtered CSV.
4. Go to Campaigns and choose SaaS Founders. Switch to Trend and select a stage. Change the period to compare cohorts.

## Product decisions

- Group by invite date so each percentage has a consistent denominator. Recent invites have had less time to convert. Stage counts include later outcomes. Each conversion uses the previous stage as denominator.
- Keep campaign and date context when opening leads. Store only saved IDs in browser storage. No messages are sent.
- The orange funnel uses a compressed visual scale for legibility. Exact numbers sit above it. Daily bars use a linear scale.
- Desktop tables become stacked rows below 768px. Sorting is available through desktop column headers.
- To evaluate the design, measure time from opening analytics to identifying a relevant reply. Check whether users correctly distinguish replies from booked meetings. No user results have been collected.

## Implementation

React, TypeScript, Vite and Tailwind. data.ts generates deterministic fixtures, Chart.tsx renders the funnel and daily bars, main.tsx owns filters, navigation and export. style.css defines shared colors, controls and layout. Inter and Lucide license files are included.
