// === AMBIL DATA SENSOR ===
async function loadData() {
  try {
    const res = await fetch("/api/sensor");
    const data = await res.json();

    // tampilkan statistik
    document.getElementById("max").textContent = data.suhumax;
    document.getElementById("min").textContent = data.suhumin;
    document.getElementById("avg").textContent = data.suhurata;

    // isi tabel
    const table = document.getElementById("sensorTable");
    table.innerHTML = "";

    data.nilai_suhu_max_humid_max.forEach(row => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${row.idx}</td>
        <td>${row.suhu}</td>
        <td>${row.humid}</td>
        <td>${row.kecerahan}</td>
        <td>${row.timestamp}</td>
      `;
      table.appendChild(tr);
    });

  } catch (err) {
    console.error("❌ Error fetch data:", err);
  }
}

// === KONTROL RELAY ===
async function controlRelay(status) {
  try {
    // kirim ke backend sesuai status
    const res = await fetch(`/api/relay/control/${status.toLowerCase()}`, {
      method: "POST",
    });

    if (res.ok) {
      const text = await res.text();
      console.log(`✅ Relay ${status}:`, text);
      const el = document.getElementById("relayStatus");
      el.textContent = `Relay ${status}`;
      el.style.color = status === "ON" ? "green" : "red";
    } else {
      console.error("⚠️ Gagal kirim status relay");
    }
  } catch (err) {
    console.error("❌ Error control relay:", err);
  }
}

// === EVENT LISTENER UNTUK TOMBOL ===
document.getElementById("btnOn").addEventListener("click", () => controlRelay("ON"));
document.getElementById("btnOff").addEventListener("click", () => controlRelay("OFF"));

// === AUTO REFRESH DATA SETIAP 3 DETIK ===
loadData();
setInterval(loadData, 3000);
