import express from "express";
import Redis from "ioredis";
import { emailQueue } from "./queue.js";

const app = express();
app.use(express.json());

app.post("/welcome-email", async (req, res) => {
  // there are three parameters to add: name of the job, data for the job, and options for the job
  await emailQueue.add(
    "send-welcome-email",
    {
      to: req.body.to,
      subject: req.body.subject || "Welcome to our service!",
      body: req.body.body,
    },
    {
      attempts: 3, // retry up to 3 times if the job fails
      backoff: { type: "exponential", delay: 1000 },
    },
  );
  res.status(202).send("Email queued");
});

app.listen(3000, () => {
  console.log("API server listening on port 3000");
});
