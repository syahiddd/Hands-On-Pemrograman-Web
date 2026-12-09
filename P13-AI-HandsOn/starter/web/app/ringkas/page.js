"use client";

import { useRef, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const KATEGORI_OPSI = ["akademik", "administrasi", "kegiatan", "lainnya"];

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [statusTeks, setStatusTeks] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState(null);
  const abortRef = useRef(null);

  const panjang = teks.trim().length;
  const bisaKirim = !memuat && panjang >= 50 && panjang <= 4400;

  async function kirimRingkas(e) {
    e.preventDefault();
    setGalat("");
    setHasil(null);

    const controller = new AbortController();
    abortRef.current = controller;
    setMemuat(true);
    setStatusTeks("Sedang meringkas dengan AI... (perkiraan 2–5 detik)");

    try {
      const res = await fetch(`${API_URL}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks: teks.trim() }),
        signal: controller.signal,
      });

      if (res.status === 502) {
        throw new Error(
          "Layanan AI (502 Bad Gateway) gagal memberikan format ringkasan yang valid. Silakan coba ulang."
        );
      }
      if (!res.ok) {
        const detail = await res.json().catch(() => ({}));
        throw new Error(
          detail.detail || `Permintaan ditolak server (status ${res.status}).`
        );
      }

      const data = await res.json();
      setHasil({ poin: [...data.poin], kategori: data.kategori });
      setStatusTeks("");
    } catch (err) {
      if (err.name === "AbortError") {
        setStatusTeks("Permintaan dibatalkan oleh pengguna.");
      } else {
        setStatusTeks("");
        setGalat(
          err.message === "Failed to fetch"
            ? "Server FastAPI tidak dapat dijangkau. Pastikan server backend sedang berjalan."
            : err.message
        );
      }
    } finally {
      abortRef.current = null;
      setMemuat(false);
    }
  }

  function batalkan() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
  }

  function ubahPoin(idx, nilai) {
    setHasil((prev) => {
      if (!prev) return prev;
      const baru = [...prev.poin];
      baru[idx] = nilai;
      return { ...prev, poin: baru };
    });
  }

  return (
    <main style={{ maxWidth: 720, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas Pengumuman</h1>

      <form onSubmit={kirimRingkas}>
        <label htmlFor="teks-pengumuman" style={{ display: "block", fontWeight: 600, marginBottom: 6 }}>
          Teks Pengumuman ({panjang}/4400 karakter, minimal 50)
        </label>
        <textarea
          id="teks-pengumuman"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel pengumuman kampus di sini (minimal 50 karakter)..."
          style={{ width: "100%", padding: 10, fontSize: 14, boxSizing: "border-box" }}
        />

        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
          <button type="submit" disabled={!bisaKirim}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={batalkan}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {statusTeks && (
        <p aria-live="polite" style={{ marginTop: 12, color: "#1d4ed8" }}>
          {statusTeks}
        </p>
      )}

      {galat && (
        <div
          role="alert"
          style={{
            marginTop: 12,
            padding: "10px 12px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            borderRadius: 6,
          }}
        >
          {galat}
        </div>
      )}

      {hasil && (
        <section
          aria-label="Hasil ringkasan AI"
          style={{
            marginTop: 18,
            padding: 14,
            border: "1px solid #cbd5e1",
            borderRadius: 8,
            background: "#f8fafc",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <strong>Hasil Ringkasan</strong>
            <span
              style={{
                fontSize: 12,
                padding: "2px 8px",
                borderRadius: 999,
                background: "#dbeafe",
                color: "#1e40af",
                fontWeight: 600,
              }}
            >
              Dibuat AI
            </span>
          </div>

          <label htmlFor="kategori-hasil" style={{ display: "block", fontSize: 13, fontWeight: 600 }}>
            Kategori (dapat diubah):
          </label>
          <select
            id="kategori-hasil"
            value={hasil.kategori}
            onChange={(e) => setHasil({ ...hasil, kategori: e.target.value })}
            style={{ marginTop: 4, marginBottom: 12, padding: 6 }}
          >
            {KATEGORI_OPSI.map((kat) => (
              <option key={kat} value={kat}>
                {kat}
              </option>
            ))}
          </select>

          <p style={{ margin: "0 0 6px 0", fontSize: 13, fontWeight: 600 }}>
            Poin Ringkasan (silakan sunting bila perlu):
          </p>
          {hasil.poin.map((p, idx) => (
            <input
              key={idx}
              type="text"
              value={p}
              onChange={(e) => ubahPoin(idx, e.target.value)}
              style={{
                display: "block",
                width: "100%",
                padding: 8,
                marginBottom: 8,
                boxSizing: "border-box",
              }}
            />
          ))}
        </section>
      )}
    </main>
  );
}
