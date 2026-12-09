from .ai_service import minta_saran_kategori, SaranKategori
from typing import Annotated
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.orm import Session

from .database import get_db
from .models import Kategori, Resep

app = FastAPI(title="API UTS Resep Masakan Nusantara")

# CORS untuk frontend Vite React (port 5173)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]

# --- Skema Pydantic ---
class KategoriOut(BaseModel):
    id: int
    nama: str
    model_config = ConfigDict(from_attributes=True)

class ResepIn(BaseModel):
    judul: str
    daerah_asal: str
    waktu_masak: str
    tingkat_kesulitan: str
    kategori_id: int

class ResepOut(ResepIn):
    id: int
    model_config = ConfigDict(from_attributes=True)

# --- Endpoint ---
@app.get("/kategori", response_model=list[KategoriOut])
def get_kategori(db: DB):
    return db.scalars(select(Kategori)).all()

@app.get("/items", response_model=list[ResepOut])
def get_items(db: DB):
    return db.scalars(select(Resep)).all()

@app.get("/items/{id}", response_model=ResepOut)
def get_item(id: int, db: DB):
    item = db.get(Resep, id)
    if not item:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    return item

@app.post("/items", response_model=ResepOut, status_code=201)
def post_item(m: ResepIn, db: DB):
    baru = Resep(**m.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru

@app.put("/items/{id}", response_model=ResepOut)
def put_item(id: int, m: ResepIn, db: DB):
    item = db.get(Resep, id)
    if not item:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    for key, value in m.model_dump().items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@app.delete("/items/{id}", status_code=204)
def delete_item(id: int, db: DB):
    item = db.get(Resep, id)
    if not item:
        raise HTTPException(status_code=404, detail="Resep tidak ditemukan")
    db.delete(item)
    db.commit()
    return None

class JudulIn(BaseModel):
    judul: str

@app.post("/ai/saran-kategori", response_model=SaranKategori)
async def saran_kategori(data: JudulIn):
    return await minta_saran_kategori(data.judul)