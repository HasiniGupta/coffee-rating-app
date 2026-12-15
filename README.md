# Brew Board

A coffee poll: vote for your favourites and watch the counts and the Top 5 change without reloading. The Express API counts one vote per coffee from each browser and never loses a vote.

**Live app:** PASTE YOUR RENDER LINK HERE

**Built for:** Workora Full Stack Development, Task 3 (Coffee Rating Application)

![Screenshot of the app](screenshot.png)

## What it does

- Twelve coffees with live vote counts
- One vote per coffee from each browser; a repeat vote is refused
- Votes show at once and are confirmed by the server
- A Top 5 leaderboard where ties share a rank
- New counts every 10 seconds, without reloading

## Start it on your computer

1. Install Node.js 22 or newer.
2. In this folder, run `npm install`.
3. Run `npm run dev` and open http://localhost:3000.
4. To start again from the original counts, stop the server and run `npm run reset`.

## API

| Method | Address | What it does |
|---|---|---|
| GET | /api/coffees | Every coffee with its votes. `myVote` is true for the ones this voter voted for |
| POST | /api/coffees/:id/vote | One vote. Send the `X-Voter-Id` header. Answers 200, or 400, 404 or 409 |
| GET | /api/leaderboard?limit=5 | The most-voted coffees with their rank (limit 1 to 12) |

Every error comes back as JSON: `{ "error": "what went wrong" }`.

## How I checked it

- `npm run check` runs check-api.mjs against the running server (add a URL to test the live app).
- WRITE ONE OR TWO LINES ON WHAT ELSE YOU TESTED BY HAND.

## What this project taught me

WRITE TWO OR THREE SENTENCES IN YOUR OWN WORDS: WHAT WAS NEW, WHAT WAS HARD, WHAT YOU WOULD DO NEXT.
