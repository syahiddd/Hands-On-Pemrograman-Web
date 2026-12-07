-- ============================================================
-- Tugas Bagian 1 - Pertemuan 12 (PostgreSQL)
-- Database: krs_124140174
-- ============================================================

-- 2a. Tambahkan diri sendiri ke tabel mahasiswa
INSERT INTO mahasiswa (nim, nama)
VALUES ('124140174', 'Syahid Amanullah');

-- 2b. Ambil tiga mata kuliah semester 3 lewat INSERT ke tabel krs
-- Menggunakan subquery berdasarkan NIM agar tetap akurat walaupun id serial berubah
INSERT INTO krs (mahasiswa_id, matkul_id, semester)
VALUES
  ((SELECT id FROM mahasiswa WHERE nim = '124140174'), 1, 3), -- Pengembangan Aplikasi Web (3 SKS)
  ((SELECT id FROM mahasiswa WHERE nim = '124140174'), 3, 3), -- Basis Data (3 SKS)
  ((SELECT id FROM mahasiswa WHERE nim = '124140174'), 4, 3); -- Jaringan Komputer (3 SKS)

-- 3. Query KRS lengkap semester 3 dengan JOIN tiga tabel
SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  mk.kode AS kode_matkul,
  mk.nama AS nama_matkul,
  mk.sks,
  k.semester
FROM krs k
JOIN mahasiswa m ON k.mahasiswa_id = m.id
JOIN matkul mk ON k.matkul_id = mk.id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- 4. Query total SKS per mahasiswa yang di atas 6, dengan GROUP BY dan HAVING
SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  SUM(mk.sks) AS total_sks
FROM mahasiswa m
JOIN krs k ON m.id = k.mahasiswa_id
JOIN matkul mk ON k.matkul_id = mk.id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim;
