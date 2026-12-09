import os
import httpx
from typing import Literal
from pydantic import BaseModel, ValidationError
from fastapi import HTTPException

MODE = os.environ.get("LLM_MODE", "tiruan")
BASE = os.environ.get("LLM_BASE_URL", "")
MODEL = os.environ.get("LLM_MODEL", "")
KUNCI = os.environ.get("LLM_API_KEY", "")

# Model Validasi Keluaran AI
class SaranKategori(BaseModel):
    kategori: Literal["Makanan Utama", "Kudapan", "Minuman", "Sambal"]
    keyakinan: Literal["tinggi", "rendah"]

SISTEM_PROMPT = """Kamu adalah asisten kategori resep masakan.
Pilih satu kategori dari: "Makanan Utama", "Kudapan", "Minuman", "Sambal".
Tentukan keyakinan: "tinggi" atau "rendah".
Balas HANYA dengan format JSON: {"kategori": "...", "keyakinan": "..."}"""

async def minta_saran_kategori(judul: str) -> SaranKategori:
    # Jika mode tiruan, langsung balas data dummy (untuk hemat kuota/testing)
    if MODE == "tiruan":
        if "Rendang" in judul or "Soto" in judul or "Ayam" in judul:
            return SaranKategori(kategori="Makanan Utama", keyakinan="tinggi")
        elif "Es" in judul or "Teh" in judul:
            return SaranKategori(kategori="Minuman", keyakinan="tinggi")
        else:
            return SaranKategori(kategori="Kudapan", keyakinan="rendah")

    # Jika mode sungguhan, panggil API LLM
    headers = {"Content-Type": "application/json", "Authorization": f"Bearer {KUNCI}"}
    payload = {
        "model": MODEL,
        "messages": [
            {"role": "system", "content": SISTEM_PROMPT},
            {"role": "user", "content": f"Judul resep: {judul}"}
        ],
        "response_format": {"type": "json_object"}
    }
    
    async with httpx.AsyncClient(timeout=30) as client:
        res = await client.post(f"{BASE}/chat/completions", headers=headers, json=payload)
        res.raise_for_status()
        jawaban = res.json()["choices"][0]["message"]["content"]
        
        try:
            # Validasi JSON dari AI
            return SaranKategori.model_validate_json(jawaban)
        except ValidationError:
            raise HTTPException(status_code=502, detail="Jawaban AI tidak sesuai format")