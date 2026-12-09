from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul


def cetak_matkul_sks_3() -> None:
    """Nomor 2: Cetak semua mata kuliah ber-SKS 3 diurutkan berdasarkan nama."""
    with Session(engine) as db:
        stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
        hasil = db.scalars(stmt).all()

        print("=== Mata Kuliah Ber-SKS 3 (Urut Nama) ===")
        for mk in hasil:
            print(f"- {mk.kode} | {mk.nama} ({mk.sks} SKS)")


def tambah_matkul(kode: str, nama: str, sks: int) -> None:
    """Nomor 3: Tambah satu mata kuliah DENGAN db.commit()."""
    with Session(engine) as db:
        matkul_baru = Matkul(kode=kode, nama=nama, sks=sks)
        db.add(matkul_baru)

        # db.commit()  # Nomor 4: dihapus/dikomentari, data tidak tersimpan
        print(f"Berhasil menambahkan: {kode} - {nama} ({sks} SKS)")


if __name__ == "__main__":
    tambah_matkul("IF25-22100", "Kecerdasan Buatan", 3)
    cetak_matkul_sks_3()
