require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const pins = {
  lat: process.env.BLYNK_PIN_LAT || "V0",
  lon: process.env.BLYNK_PIN_LON || "V1",
  vibration: process.env.BLYNK_PIN_VIBRATION || "V2",
  camera: process.env.BLYNK_PIN_CAMERA || "V3",
  gps: process.env.BLYNK_PIN_GPS_STATUS || "V4",
  device: process.env.BLYNK_PIN_DEVICE_STATUS || "V5"
};

function truthy(value) {
  if (typeof value === "boolean") return value;
  const s = String(value ?? "").toLowerCase().trim();
  return ["1", "true", "on", "aktif", "online", "detected"].includes(s);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.BLYNK_AUTH_TOKEN) });
});

app.get("/api/telemetry", async (_req, res) => {
  const token = process.env.BLYNK_AUTH_TOKEN;
  if (!token || token === "PASTE_DEVICE_AUTH_TOKEN_HERE") {
    return res.status(503).json({
      connected: false,
      demo: true,
      message: "BLYNK_AUTH_TOKEN belum diatur. Dashboard sedang memakai data contoh.",
      telemetry: null
    });
  }

  try {
    const base = (process.env.BLYNK_BASE_URL || "https://blynk.cloud").replace(/\/$/, "");
    const url = `${base}/external/api/getAll?token=${encodeURIComponent(token)}`;
    const response = await fetch(url, { headers: { "Accept": "application/json" } });
    const raw = await response.text();
    if (!response.ok) {
      return res.status(response.status).json({
        connected: false, demo: false,
        message: "Blynk menolak permintaan. Periksa token dan konfigurasi device.",
        detail: raw.slice(0, 300)
      });
    }
    let data;
    try { data = JSON.parse(raw); } catch { data = {}; }
    const read = (pin) => data[pin] ?? data[pin.toLowerCase()] ?? null;
    const latRaw = read(pins.lat);
    const lonRaw = read(pins.lon);
    let lat = Number(latRaw), lon = Number(lonRaw);

    // Beberapa datastream lokasi mengembalikan pasangan [longitude, latitude].
    if (Array.isArray(latRaw) && latRaw.length >= 2) {
      lon = Number(latRaw[0]); lat = Number(latRaw[1]);
    }
    const hasLocation = Number.isFinite(lat) && Number.isFinite(lon) &&
      Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

    res.json({
      connected: true,
      demo: false,
      receivedAt: new Date().toISOString(),
      telemetry: {
        latitude: hasLocation ? lat : null,
        longitude: hasLocation ? lon : null,
        vibration: truthy(read(pins.vibration)),
        camera: truthy(read(pins.camera)),
        gpsStatus: String(read(pins.gps) ?? (hasLocation ? "GPS aktif" : "Menunggu data")),
        deviceStatus: String(read(pins.device) ?? "Terhubung"),
        raw: data
      }
    });
  } catch (error) {
    res.status(502).json({
      connected: false, demo: false,
      message: "Tidak dapat menghubungi Blynk Cloud.",
      detail: error.message
    });
  }
});

app.listen(PORT, () => console.log(`SmartTrack Home berjalan di http://localhost:${PORT}`));
