const $ = (id) => document.getElementById(id);
const DEMO = { latitude: -6.200000, longitude: 106.816666, vibration: false, camera: false, gpsStatus: "GPS siap", deviceStatus: "Mode demo" };
let lastAlert = false;

function setText(id, value) { $(id).textContent = value; }
function addActivity(title, detail, symbol = "⌁", color = "blue-bg") {
  const list = $("activity-list");
  const item = document.createElement("div");
  item.className = "activity-item";
  const icon = document.createElement("span"); icon.className = `activity-symbol ${color}`; icon.textContent = symbol;
  const content = document.createElement("div");
  const b = document.createElement("b"); b.textContent = title;
  const small = document.createElement("small"); small.textContent = detail;
  content.append(b, small);
  const time = document.createElement("time"); time.textContent = "Baru saja";
  item.append(icon, content, time); list.prepend(item);
  while (list.children.length > 6) list.removeChild(list.lastChild);
}
function render(data, demo) {
  const t = data || DEMO;
  const hasCoords = Number.isFinite(Number(t.latitude)) && Number.isFinite(Number(t.longitude));
  const lat = hasCoords ? Number(t.latitude) : DEMO.latitude;
  const lon = hasCoords ? Number(t.longitude) : DEMO.longitude;
  setText("connection-label", demo ? "MODE DEMO" : "BLYNK TERHUBUNG");
  setText("device-status", demo ? "Demo aktif" : (t.deviceStatus || "Terhubung"));
  setText("device-caption", demo ? "Menunggu konfigurasi token Blynk" : "Data diterima dari Blynk Cloud");
  setText("gps-status", hasCoords ? "Lokasi tersedia" : (t.gpsStatus || "Menunggu data"));
  setText("vibration-status", t.vibration ? "Terdeteksi" : "Normal");
  setText("vibration-caption", t.vibration ? "Periksa kendaraan Anda" : "Tidak ada indikasi getaran");
  $("vibration-dot").className = `dot ${t.vibration ? "" : "green"}`;
  $("vibration-dot").style.background = t.vibration ? "#e99a35" : "";
  setText("camera-status", t.camera ? "Aktif" : "Standby");
  setText("camera-caption", t.camera ? "Kamera terindikasi aktif" : "Kamera belum aktif / standby");
  $("camera-dot").className = `dot ${t.camera ? "green" : "gray"}`;
  setText("coordinates", `${lat.toFixed(6)}, ${lon.toFixed(6)}`);
  setText("latitude", lat.toFixed(6)); setText("longitude", lon.toFixed(6));
  setText("location-note", hasCoords && !demo ? "Koordinat diterima dari Blynk" : "Lokasi contoh — menunggu data GPS");
  $("maps-link").href = `https://www.google.com/maps?q=${lat},${lon}`;
  setText("security-vibration", t.vibration ? "Terdeteksi" : "Normal");
  setText("security-camera", t.camera ? "Aktif" : "Standby");
  setText("security-gps", hasCoords ? "Tersedia" : "Menunggu data");
  const alert = Boolean(t.vibration);
  setText("security-title", alert ? "Perhatian: getaran terdeteksi" : "Sistem dalam kondisi aman");
  setText("security-description", alert ? "Periksa kendaraan dan pastikan kondisi aman." : "Belum ada indikasi gangguan keamanan.");
  if (alert && !lastAlert) addActivity("Getaran terdeteksi", "Sensor mengirim indikasi getaran ke sistem.", "!", "orange-bg");
  if (!alert && lastAlert) addActivity("Status getaran kembali normal", "Sensor tidak lagi mendeteksi getaran.", "✓", "green-bg");
  lastAlert = alert;
  setText("last-update", `Sinkronisasi: ${new Date().toLocaleTimeString("id-ID")}`);
  setText("integration-note", demo ? "Demo aktif. Lengkapi konfigurasi .env untuk menghubungkan Blynk." : "Koneksi Blynk berhasil. Data diperbarui otomatis setiap 5 detik.");
}
async function refresh() {
  $("refreshBtn").textContent = "…";
  try {
    const response = await fetch("/api/telemetry", { cache: "no-store" });
    const result = await response.json();
    if (!response.ok && !result.demo) throw new Error(result.message || "Gagal mengambil data");
    render(result.telemetry || DEMO, Boolean(result.demo));
    if (!result.demo && result.telemetry) {
      const raw = JSON.stringify(result.telemetry);
      if (window.lastTelemetry !== raw) {
        addActivity("Data perangkat disinkronkan", "Pembaruan data diterima dari Blynk Cloud.", "↻", "green-bg");
        window.lastTelemetry = raw;
      }
    }
  } catch (error) {
    setText("connection-label", "KONEKSI TERGANGGU");
    setText("integration-note", error.message);
  } finally { $("refreshBtn").textContent = "↻"; }
}
const now = new Date();
setText("today", now.toLocaleDateString("id-ID", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).toUpperCase());
$("refreshBtn").addEventListener("click", refresh);
refresh();
setInterval(refresh, 5000);
