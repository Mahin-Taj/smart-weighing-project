const dbName = "smartweigh";
const db = db.getSiblingDB(dbName);

// Insert Machine (only if not exists)
db.machines.updateOne(
  { machineId: "WX-001" },
  {
    $set: {
      machineId: "WX-001",
      name: "Smart Weigh Machine 1",
      location: "Test Location",
      deviceId: "device_001",
      qrToken: "SWM001",
      status: "active",
      createdAt: new Date()
    }
  },
  { upsert: true }
);

// Insert or update device
db.devices.updateOne(
  { deviceId: "device_001" },
  {
    $set: {
      deviceId: "device_001",
      machineId: "WX-001",
      mqttTopic: "smartweigh/machine1",
      status: "online",
      lastSeen: new Date()
    }
  },
  { upsert: true }
);