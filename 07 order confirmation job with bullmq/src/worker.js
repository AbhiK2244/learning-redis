import { Worker } from "bullmq";
import { connection } from "./queue.js";

// three parameters: name of the queue, processor function, and options
const worker = new Worker("emails", async job => {
    console.log("processing email job...", job.id, job.name, job.data);
    (await new Promise(resolve => setTimeout(resolve, 1000)));
    console.log("email job completed", job.id, job.name, job.data);
}, { connection });

worker.on("completed", job => {
    console.log("job completed event received", job.id, job.name, job.data);
});

worker.on("failed", (job, err) => {
    console.log("job failed event received", job.id, job.name, job.data, err);
});