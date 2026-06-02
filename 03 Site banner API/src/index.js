import express from "express";
import Redis from "ioredis";

const app = express();
app.use(express.json());

// Connect to Redis
const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");


const BANNER_KEY = "app:banner";  // Key to store the banner message in Redis 

app.post("/banner", async (req, res) => {
    //.set(key, value) is used to store a value in Redis under a specific key. In this case, we are storing the banner message received from the request body under the key defined by BANNER_KEY.
    await redis.set(BANNER_KEY, req.body.message || "Kuchh tha nahi to yahi set kardiya."); // Store the banner message in Redis
    res.json({ success: true });
});

app.get("/banner", async (req, res) => {
    //.get(key) is used to retrieve the value stored in Redis for a specific key. In this case, we are retrieving the banner message stored under the key defined by BANNER_KEY and sending it back in the response.
    const banner = await redis.get(BANNER_KEY); // Retrieve the banner message from Redis
    res.json({ banner });
});

app.delete("/banner", async (req, res) => {
    //.del(key) is used to delete a key-value pair from Redis. In this case, we are deleting the banner message stored under the key defined by BANNER_KEY.
    await redis.del(BANNER_KEY); // Delete the banner message from Redis
    res.json({ success: true });
});

app.get("/banner/exists", async (req, res) => {
    //.exists(key) is used to check if a specific key exists in Redis. It returns 1 if the key exists and 0 if it does not. In this case, we are checking if the banner message exists under the key defined by BANNER_KEY and sending the result back in the response.
    const exists = await redis.exists(BANNER_KEY); // Check if the banner message exists in Redis
    res.json({ exists: !!exists }); // Convert the result to a boolean (true if exists, false if not)
    // or BOOLEAN(exists) can also be used to convert the result to a boolean value.
});


// to check if the redis is connected or not, we can use the ping command. If the connection is successful, it will return "PONG". This endpoint can be used to verify that our application can communicate with the Redis server.
app.get("/redis", async (req, res) => {
    const reply = await redis.ping(); // redis.ping() returns "PONG" if the connection is successful
    res.json({ redis: reply });
})

app.listen(3000, () => {
    console.log("Server is running on port 3000");
});