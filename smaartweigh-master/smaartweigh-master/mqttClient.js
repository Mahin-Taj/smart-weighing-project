const mqtt = require("mqtt");
const broker = process.env.MQTT_BROKER || "mqtt://localhost";

const client = mqtt.connect(broker, { keepalive: 30, reconnectPeriod: 2000 });

client.on("connect", () => console.log("✅ MQTT client ready (Phase 2)"));
client.on("error", (err) => console.error("MQTT Error:", err));

module.exports = client;