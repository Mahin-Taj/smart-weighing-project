require("dotenv").config();
const express = require("express");
const cors = require('cors');
const path = require("path");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());
const PORT = process.env.PORT || 3000;

app.use(express.json());

const url = "mongodb://127.0.0.1:27017";
const client = new MongoClient(url);
const dbName = "smartweigh";

let db;

async function connectDB() {
    await client.connect();
    db = client.db(dbName);
    console.log("MongoDB connected");
}
connectDB();

const machine = {
    id: "WX-001",
    status: "Idle"
};

app.get("/", (req, res) => {
    res.redirect("/scan");
});

app.get("/scan/:machineId", async(req, res) => {
    const machineId = req.params.machineId;

    if (machineId !== machine.id) {
        return res.send("Invalid QR");
    }

    const activeSession = await db.collection("sessions").findOne({
        machineId: machineId,
        status: { $in: ["running"] }
    });

    if (activeSession) {
        return res.send("Machine currently in use. Please wait.");
    }

    const session = {
        sessionId: "session_" + Date.now(),
        machineId: machineId,
        deviceId: "device_001",
        status: "initiated",
        paymentStatus: "pending",
        startTime: new Date(),
        endTime: null,
        duration: null,
        weight: null,
        cost: null,
        amount: 0,
        razorpayOrderId: null,
        razorpayPaymentId: null,
        razorpaySignature: null
    };

    await db.collection("sessions").insertOne(session);

    await db.collection("machine_logs").insertOne({
        machineId: machineId,
        sessionId: session.sessionId,
        event: "session_created",
        timestamp: new Date()
    });

    console.log(`Session created: ${session.sessionId}`);

    res.json({
        status: "success",
        message: "Session created",
        sessionId: session.sessionId,
        machineId: machineId
    });
});

app.get("/scan", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "scan.html"));
});

app.post("/api/session/start-machine", async(req, res) => {
    const { sessionId, machineId } = req.body;

    const session = await db.collection("sessions").findOne({ sessionId });

    if (!session || session.status !== "initiated") {
        return res.json({ message: "Invalid or already started session" });
    }

    // START machine
    await db.collection("sessions").updateOne({ sessionId }, { $set: { status: "running" } });

    await db.collection("machine_logs").insertOne({
        machineId,
        sessionId,
        event: "machine_started",
        timestamp: new Date()
    });

    console.log(`Machine ${machineId} STARTED`);

    // 🔥 AUTO STOP AFTER 30 SECONDS
    setTimeout(async() => {
        const endTime = new Date();

        await db.collection("sessions").updateOne({ sessionId }, [{
            $set: {
                status: "completed",
                endTime: endTime,
                duration: {
                    $divide: [
                        { $subtract: [endTime, "$startTime"] },
                        1000
                    ]
                }
            }
        }]);

        await db.collection("machine_logs").insertOne({
            machineId,
            sessionId,
            event: "machine_stopped",
            timestamp: endTime
        });

        console.log(`Machine ${machineId} AUTO STOPPED`);
    }, 30000);

    res.json({
        status: "success",
        message: "Machine started",
        sessionId,
        machineId
    });
});

app.post("/api/session/stop", async(req, res) => {
    const { sessionId, machineId } = req.body;

    // 1. Find session
    const session = await db.collection("sessions").findOne({ sessionId });

    if (!session || session.status !== "running") {
        return res.json({ message: "No active running session found" });
    }

    // 2. Update session → completed + endTime + duration
    const endTime = new Date();

    await db.collection("sessions").updateOne({ sessionId }, [{
        $set: {
            status: "completed",
            endTime: endTime,
            duration: {
                $divide: [
                    { $subtract: [endTime, "$startTime"] },
                    1000
                ]
            }
        }
    }]);

    // 3. Log machine stop
    await db.collection("machine_logs").insertOne({
        machineId,
        sessionId,
        event: "machine_stopped",
        timestamp: endTime
    });

    console.log(`Machine ${machineId} STOPPED`);

    res.json({
        message: "Machine stopped",
        sessionId,
        machineId
    });
});


app.get("/sessions", async(req, res) => {
    const sessions = await db.collection("sessions")
        .find()
        .sort({ startTime: -1 })
        .toArray();
    res.json(sessions);
});

app.get("/logs", async(req, res) => {
    const logs = await db.collection("machine_logs")
        .find()
        .sort({ timestamp: -1 })
        .toArray();
    res.json(logs);
});

app.get('/trigger', (req, res) => {
    console.log("Machine triggered:", req.query.machine);

    res.json({
        success: true,
        message: "Machine Started"
    });
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});