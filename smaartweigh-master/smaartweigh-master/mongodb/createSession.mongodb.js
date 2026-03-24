const dbName = "smartweigh";
const db = db.getSiblingDB(dbName);

db.sessions.insertOne({
  sessionId: "session_" + Date.now(),
  machineId: "WX-001",
  deviceId: "device_001",
  qrToken: "SWM001",
  status: "started",
  machineStatus: "idle",
  startTime: new Date(),
  endTime: null,
  duration: null,
  weight: null,
  cost: 0,
  paymentStatus: "pending"
});