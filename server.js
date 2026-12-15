// Brew Board: vote for your favourite coffees. Counts update without reloading, and a leaderboard
// shows the top picks. Start it with "npm run dev", then open http://localhost:3000

const path = require('node:path');
const express = require('express');
const { createStore } = require('./store');

const app = express();
const PORT = process.env.PORT || 3000;
const coffees = createStore(path.join(__dirname, 'data', 'coffees.json'), require('./data/coffees.seed.json'));
const votes = createStore(path.join(__dirname, 'data', 'votes.json'), []);   // who voted for what

// Each browser makes up a random voter id and sends it in this header with every request.
const VOTER_ID = /^[A-Za-z0-9-]{8,64}$/;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// The voter id from the request, or null when it is missing or odd-looking.
function voterOf(req) {
  const id = req.get('X-Voter-Id') || '';
  return VOTER_ID.test(id) ? id : null;
}

// GET /api/coffees: every coffee with its vote count, and myVote: true for the ones this voter
// has voted for (done).
app.get('/api/coffees', (req, res) => {
  const voter = voterOf(req);
  const mine = new Set(votes.all().filter((v) => v.voterId === voter).map((v) => v.coffeeId));
  res.json(coffees.all().map((c) => ({ ...c, myVote: mine.has(c.id) })));
});

// POST /api/coffees/:id/vote: one vote from this voter for this coffee.
app.post('/api/coffees/:id/vote', (req, res) => {
  const voter = voterOf(req);

if (!voter) {
  return res.status(400).json({ error: 'Missing or invalid X-Voter-Id header.' });
}

const coffee = coffees.all().find(
  (c) => c.id === Number(req.params.id)
);

if (!coffee) {
  return res.status(404).json({ error: 'Coffee not found.' });
}

const allVotes = votes.all();

if (allVotes.some(
  (v) => v.coffeeId === coffee.id && v.voterId === voter
)) {
  return res.status(409).json({ error: 'Already voted.' });
}

coffee.votes += 1;
coffees.save(
  coffees.all().map((c) => c.id === coffee.id ? coffee : c)
);

allVotes.push({
  coffeeId: coffee.id,
  voterId: voter,
  at: new Date().toISOString()
});

votes.save(allVotes);

res.json({ id: coffee.id, votes: coffee.votes, myVote: true });
  // TODO 1: count one vote, once per voter.
  //   a. const voter = voterOf(req). No voter: 400 { error: 'Missing or invalid X-Voter-Id header.' }
  //   b. Find the coffee whose id equals Number(req.params.id). None: 404.
  //   c. If votes.all() already has { coffeeId, voterId } for this pair: 409 (already voted).
  //   d. Add 1 to the coffee's votes and save the list; add { coffeeId, voterId, at } to votes and save.
  //   e. Answer 200 with { id, votes, myVote: true }.
  //   Keep every step synchronous (no await between reading and saving). The guide explains why.
  
});

// GET /api/leaderboard?limit=5: the most-voted coffees.
app.get('/api/leaderboard', (req, res) => {
  const limit = req.query.limit === undefined ? 5 : Number(req.query.limit);

if (!Number.isInteger(limit) || limit < 1 || limit > 12) {
  return res.status(400).json({ error: 'Limit must be a whole number from 1 to 12.' });
}

const sorted = [...coffees.all()].sort((a, b) =>
  b.votes - a.votes || a.name.localeCompare(b.name)
);

const leaderboard = sorted.slice(0, limit).map((coffee, index, list) => {
  const rank = index === 0 || coffee.votes !== list[index - 1].votes
    ? index + 1
    : list[index - 1].rank;

  return {
    rank,
    id: coffee.id,
    name: coffee.name,
    votes: coffee.votes
  };
});

res.json(leaderboard);
  // TODO 2: the top coffees, most votes first.
  //   a. limit comes from req.query.limit: default 5; a whole number from 1 to 12, otherwise 400.
  //   b. Sort a copy of the list by votes (high to low), and by name (A to Z) when votes are equal.
  //   c. Answer with the first `limit` coffees as { rank, id, name, votes }. Coffees with the same
  //      number of votes share a rank: 1, 2, 2, 4.
  
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'There is no API route at this address.' });
});

app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Something went wrong on the server.' : err.message });
});

app.listen(PORT, () => {
  console.log(`Brew Board is running at http://localhost:${PORT}`);
});
