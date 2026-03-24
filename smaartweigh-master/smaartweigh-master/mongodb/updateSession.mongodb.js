const dbName = "smartweigh";
const db = db.getSiblingDB(dbName);

const latestSession = db.sessions.find().sort({ startTime: -1 }).limit(1).toArray();

if (latestSession.length > 0) {
  db.sessions.updateOne(
    { sessionId: latestSession[0].sessionId },
    {
      $set: {
        machineStatus: "idle",
        cost: 0
      }
    }
  );
}