import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());


const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');

const QUEUE_KEY = "email:queue";

// inserted from left, processed from right (FIFO)

app.post("/email", async (req, res) => {
  const { to, subject, body } = req.body;

  const job = {
    to,
    subject,
    body,
    createdAt: new Date().toISOString()
  };

  await redis.lpush(QUEUE_KEY, JSON.stringify(job));
  res.json({ queued: true, job });
});


app.get("/email/process-one", async (req, res) => {
  const rawJob = await redis.rpop(QUEUE_KEY);

  if (!rawJob) {
    return res.status(404).json({ error: "No email jobs found" });
  }

  const job = JSON.parse(rawJob);
  // Simulate email processing
  res.json({ message: "email sent", job });
});



app.listen(3000, () => {
  console.log('Email queue server running on http://localhost:3000');
});