import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks, diambil, nonaktif, onAmbil }) {
  return (
    <article className={styles.kartu}>
      <h3>{nama}</h3>
      <p>
        {kode} — {sks} SKS
      </p>
      {onAmbil && (
        <button type="button" onClick={onAmbil} disabled={diambil || nonaktif}>
          {diambil ? "Sudah diambil" : "Ambil mata kuliah"}
        </button>
      )}
    </article>
  );
}
