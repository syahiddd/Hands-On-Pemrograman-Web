from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulCreate(BaseModel):
    kode: str = Field(..., min_length=1, max_length=12)
    nama: str = Field(..., min_length=1)
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None


class MatkulUpdate(BaseModel):
    nama: str = Field(..., min_length=1)
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kode: str
    nama: str
    sks: int
    deskripsi: str | None = None


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(db: Session = Depends(get_db)):
    return db.scalars(select(Matkul).order_by(Matkul.id)).all()


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def tambah_matkul(payload: MatkulCreate, db: Session = Depends(get_db)):
    matkul_baru = Matkul(**payload.model_dump())
    db.add(matkul_baru)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Mata kuliah dengan kode '{payload.kode}' sudah ada",
        )
    db.refresh(matkul_baru)
    return matkul_baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, payload: MatkulUpdate, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan",
        )
    matkul.nama = payload.nama
    matkul.sks = payload.sks
    matkul.deskripsi = payload.deskripsi
    db.commit()
    db.refresh(matkul)
    return matkul


@app.delete("/matkul/{kode}")
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if not matkul:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Mata kuliah dengan kode '{kode}' tidak ditemukan",
        )
    db.delete(matkul)
    db.commit()
    return {"message": f"Mata kuliah '{kode}' berhasil dihapus"}
