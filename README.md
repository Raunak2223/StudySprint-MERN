# StudySprint

A Semester III study planner for tracking tasks across subjects. Add a task with a due date, filter by subject, edit deadlines and tick off completed work. The progress ring reflects the entire list even while a filter is active.

## Run locally

With Docker, run `docker build -t studysprint .` and then `docker run --rm -p 3000:10000 studysprint`. Open http://localhost:3000.

With Node.js 22, start MongoDB locally or set MONGODB_URI in the server environment. Run `npm install`, `npm test` and `npm start`. The default port is 3000.

## Architecture

React renders the planner. Express validates tasks, then uses the MongoDB driver to store them in studysprint.tasks. GET and POST use /api/tasks. PUT and DELETE use /api/tasks/:id. GET /health checks MongoDB connectivity.

The browser stores a random identifier and sends it as X-Planner to scope database operations. This is a classroom demonstration without user accounts. Use sample data only. The Docker demo uses temporary MongoDB storage on loopback and tasks can disappear after sleep or a restart.
