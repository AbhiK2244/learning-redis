import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

function otpKey(phone) {
  return `otp:${phone}`;
}

app.post("/otp", async (req, res) => {
  const { phone } = req.body;

  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate a random 6-digit OTP
  await redis.set(otpKey(phone), otp, "EX", 30); // Store the OTP in Redis with a TTL of 60 seconds
  res.json({ otp });
});

app.post("/otp/verify", async (req, res) => {
  const { phone, otp } = req.body;

  const storedOtp = await redis.get(otpKey(phone));

  if (!storedOtp) {
    return res
      .status(400)
      .json({ success: false, message: "OTP expired or not found" });
  }

  if (storedOtp !== otp) {
    return res.status(400).json({ success: false, message: "Invalid OTP" });
  }

  // you can add additional logic here to mark the user as verified or create a session, etc.
  await redis.del(otpKey(phone)); // Remove OTP from Redis after successful verification
  res.json({ success: true, message: "OTP verified successfully" });
});

app.get("/otp/:phone/ttl", async (req, res) => {
  const { phone } = req.params;
  const ttl = await redis.ttl(otpKey(phone)); // Get the TTL of the OTP for the given phone number

  // TTL can return -2 if the key does not exist, -1 if the key exists but has no associated expire, and a positive integer representing the remaining time to live in seconds if the key exists and has an associated expire.
  if (ttl === -2) {
      return res.status(404).json({ success: false, message: "OTP not found" });
  }
  res.json({ ttl, phone });
});

app.get("/redis", async (req, res) => {
  const reply = await redis.ping(); // redis.ping() returns "PONG" if the connection is successful
  res.json({ redis: reply });
});

app.listen(3000, () => {
  console.log("Server is running on http://localhost:3000");
});
