const dbName = "smartweigh";
const db = db.getSiblingDB(dbName);

db.sessions.createIndex({ sessionId: 1 }, { unique: true });
db.sessions.createIndex({ machineId: 1 });
db.sessions.createIndex({ status: 1 });
db.sessions.createIndex({ startTime: -1 });

db.sessions.createIndex(
  { endTime: 1 },
  { expireAfterSeconds: 86400 }
);

print("Indexes created");