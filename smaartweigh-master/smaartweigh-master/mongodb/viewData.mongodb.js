const dbName = "smartweigh";
const db = db.getSiblingDB(dbName);

print("\n=== COLLECTIONS ===");
printjson(db.getCollectionNames());

print("\n=== MACHINES ===");
printjson(db.machines.find().toArray());

print("\n=== DEVICES ===");
printjson(db.devices.find().toArray());

print("\n=== SESSIONS ===");
printjson(db.sessions.find().sort({ startTime: -1 }).toArray());

print("\n=== MACHINE LOGS ===");
printjson(db.machine_logs.find().sort({ timestamp: -1 }).toArray());

"Done";