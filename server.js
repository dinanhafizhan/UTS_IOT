import express from "express";
import cors from "cors";
import mqtt from "mqtt";
import db from "./db.js";

const app = express();
app.use(cors());
app.use(express.static("public"));
const port = 3000;

// === MQTT Connection ===
const mqttClient = mqtt.connect("mqtt://broker.hivemq.com");

mqttClient.on("connect", () => {
  console.log("📡 Terhubung ke MQTT Broker");
  mqttClient.subscribe("iot/dinan/sensor/data"); // topik sensor dari ESP32
});

mqttClient.on("message", (topic, message) => {
  try {
    const data = JSON.parse(message.toString());
    const { suhu, humidity, lux } = data;

    // Simpan ke DB
    db.query(
      "INSERT INTO data_sensor (suhu, humidity, lux) VALUES (?, ?, ?)",
      [suhu, humidity, lux],
      (err) => {
        if (err) console.error("❌ DB Error:", err);
        else console.log("✅ Data tersimpan:", data);
      }
    );
  } catch (err) {
    console.error("⚠️ Error parsing MQTT:", err);
  }
});

// === API JSON untuk frontend ===
app.get("/api/sensor", (req, res) => {
  db.query("SELECT * FROM data_sensor ORDER BY timestamp DESC LIMIT 10", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const suhuValues = rows.map(r => r.suhu);
    const humidityValues = rows.map(r => r.humidity);

    const result = {
      suhumax: Math.max(...suhuValues),
      suhumin: Math.min(...suhuValues),
      suhurata: (suhuValues.reduce((a, b) => a + b, 0) / suhuValues.length).toFixed(2),
      nilai_suhu_max_humid_max: rows.map(r => ({
        idx: r.id,
        suhu: r.suhu,
        humid: r.humidity,
        kecerahan: r.lux,
        timestamp: r.timestamp
      }))
    };

    res.json(result);
  });
});

// === API UNTUK KONTROL RELAY ===
app.post("/api/relay/control/:status", (req, res) => {
  const { status } = req.params;

  if (status === "on" || status === "off") {
    mqttClient.publish("iot/dinan/relay/control", status.toUpperCase());
    console.log(`🔘 Relay dikirim perintah: ${status.toUpperCase()}`);
    res.send(`Relay ${status.toUpperCase()}`);
  } else {
    res.status(400).send("Status relay tidak valid");
  }
});

app.listen(port, () => console.log(`🚀 Server berjalan di http://localhost:${port}`));
