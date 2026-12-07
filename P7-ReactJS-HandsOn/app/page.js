"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const API_URL = "http://localhost:8000/matkul";
const BATAS_SKS = 27;

export default function Beranda() {
  const [data, setData] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galatMuat, setGalatMuat] = useState("");

  const [diambil, setDiambil] = useState([]);
  const [batasTercapai, setBatasTercapai] = useState(false);

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("3");
  const [galatKolom, setGalatKolom] = useState({});
  const [galat, setGalat] = useState("");
  const [pesan, setPesan] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((r) => {
        if (!r.ok) throw new Error("Gagal memuat");
        return r.json();
      })
      .then((d) => {
        setData(d);
        setMemuat(false);
      })
      .catch(() => {
        setGalatMuat("Gagal memuat.");
        setMemuat(false);
      });
  }, []);

  const totalSks = data
    .filter((m) => diambil.includes(m.kode))
    .reduce((jumlah, m) => jumlah + m.sks, 0);

  function ambilMatkul(m) {
    if (diambil.includes(m.kode)) return;
    if (totalSks + m.sks > BATAS_SKS) {
      setBatasTercapai(true);
      return;
    }
    setDiambil([...diambil, m.kode]);
    if (totalSks + m.sks >= BATAS_SKS) {
      setBatasTercapai(true);
    }
  }

  async function tambah(e) {
    e.preventDefault();
    setGalatKolom({});
    setGalat("");
    setPesan("");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode,
          nama,
          sks: sks === "" ? 0 : Number(sks),
        }),
      });

      if (res.status === 422) {
        const { detail } = await res.json();
        const perKolom = {};
        for (const item of detail) {
          const namaKolom = item.loc?.[1];
          if (namaKolom && !perKolom[namaKolom]) {
            perKolom[namaKolom] = item.msg;
          }
        }
        setGalatKolom(perKolom);
        if (Object.keys(perKolom).length === 0 && detail[0]?.msg) {
          setGalat(detail[0].msg);
        }
        return;
      }

      if (!res.ok) {
        const isi = await res.json().catch(() => null);
        setGalat(isi?.detail || "Gagal menyimpan. Coba lagi.");
        return;
      }

      const baru = await res.json();
      setData([...data, baru]);
      setKode("");
      setNama("");
      setSks("3");
      setPesan("Mata kuliah tersimpan.");
    } catch {
      setGalat("Gagal menyimpan. Coba lagi.");
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>
      <p>
        Total SKS diambil: <strong>{totalSks}</strong> / {BATAS_SKS} SKS
      </p>
      {(batasTercapai || totalSks >= BATAS_SKS) && (
        <p role="alert">Batas SKS tercapai</p>
      )}

      {memuat && <p>Memuat mata kuliah...</p>}
      {galatMuat && <p role="alert">{galatMuat}</p>}

      {!memuat &&
        !galatMuat &&
        data.map((m) => (
          <KartuMatkul
            key={m.kode}
            kode={m.kode}
            nama={m.nama}
            sks={m.sks}
            diambil={diambil.includes(m.kode)}
            nonaktif={totalSks + m.sks > BATAS_SKS}
            onAmbil={() => ambilMatkul(m)}
          />
        ))}

      <section style={{ marginTop: "28px" }}>
        <h2>Tambah Mata Kuliah</h2>
        <form onSubmit={tambah} noValidate>
          <div style={{ marginBottom: "12px" }}>
            <label htmlFor="kode">Kode (pola IF00-00000)</label>
            <br />
            <input
              id="kode"
              type="text"
              value={kode}
              onChange={(e) => setKode(e.target.value)}
              placeholder="IF25-33001"
            />
            {galatKolom.kode && <p role="alert">{galatKolom.kode}</p>}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label htmlFor="nama">Nama mata kuliah</label>
            <br />
            <input
              id="nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Pemrograman Lanjut"
            />
            {galatKolom.nama && <p role="alert">{galatKolom.nama}</p>}
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label htmlFor="sks">SKS (1–6)</label>
            <br />
            <input
              id="sks"
              type="number"
              value={sks}
              onChange={(e) => setSks(e.target.value)}
            />
            {galatKolom.sks && <p role="alert">{galatKolom.sks}</p>}
          </div>

          <button type="submit">Simpan</button>
          {galat && <p role="alert">{galat}</p>}
          {pesan && <p>{pesan}</p>}
        </form>
      </section>
    </main>
  );
}
