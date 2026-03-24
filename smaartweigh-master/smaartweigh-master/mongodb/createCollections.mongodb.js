const dbName = "smartweigh";
const db = db.getSiblingDB(dbName);

db.createCollection("machines");
db.createCollection("devices");
db.createCollection("sessions");
db.createCollection("machine_logs");