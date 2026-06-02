import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

function userKeyJSON(id) {
  return `user:${id}:json`;
}

function userKeyHash(id) {
  return `user:${id}:hash`;
}

// Store user profile as JSON string
app.post("/user/:id/json", async (req, res) => {
  const id = req.params.id;
  const userData = req.body;
  await redis.set(userKeyJSON(id), JSON.stringify(userData));
  res.json({ message: `User ${id} saved as JSON` });
});

app.get("/user/:id/json", async (req, res) => {
  const id = req.params.id;
  const raw = await redis.get(userKeyJSON(id));
  const user = raw ? JSON.parse(raw) : null;
  res.json({ user });
});

// Store user profile as HASH
app.post("/user/:id/hash", async (req, res) => {
  const id = req.params.id;
  const userData = req.body;
  await redis.hset(userKeyHash(id), userData);
  res.json({ message: `User ${id} saved as HASH` });
});

app.get("/user/:id/hash", async (req, res) => {
  const id = req.params.id;
  const user = await redis.hgetall(userKeyHash(id));
  res.json({ user });
});


app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
