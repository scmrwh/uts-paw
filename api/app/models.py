from sqlalchemy import String, ForeignKey, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column
from .database import Base

class Kategori(Base):
    __tablename__ = "kategori"
    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True)

class Resep(Base):
    __tablename__ = "resep"
    id: Mapped[int] = mapped_column(primary_key=True)
    judul: Mapped[str] = mapped_column(String(120))
    daerah_asal: Mapped[str] = mapped_column(String(100))
    waktu_masak: Mapped[str] = mapped_column(String(50))
    tingkat_kesulitan: Mapped[str] = mapped_column(String(20))
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id", ondelete="RESTRICT"))

    __table_args__ = (
        CheckConstraint("tingkat_kesulitan IN ('Mudah', 'Sedang', 'Sulit')", name="check_tingkat_kesulitan"),
    )