import express from "express";
import Redis from "ioredis";
import mongoose from "mongoose";

const app = express();

// Connect to Redis
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");


app.get("/redis", async (req, res) => {
    const reply = await redis.ping(); // redis.ping() returns "PONG" if the connection is successful
    res.json({ redis: reply });
})

// Connect to MongoDB

app.get("/mongo", async (req, res) => {
    const url = process.env.MONGO_URL || "mongodb://localhost:27017/learning_redis";

    if (mongoose.connection.readyState === 0) { // Check if not already connected. 0 means disconnected. 1 means connected, 2 means connecting, 3 means disconnecting.
        await mongoose.connect(url);
    }

    res.json({ mongo: "Connected to MongoDB", Database: mongoose.connection.name });
})

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});