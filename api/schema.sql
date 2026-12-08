CREATE TABLE kategori (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE resep (
  id SERIAL PRIMARY KEY,
  judul VARCHAR(120) NOT NULL,
  daerah_asal VARCHAR(100) NOT NULL,
  waktu_masak VARCHAR(50) NOT NULL,
  tingkat_kesulitan VARCHAR(20) NOT NULL CHECK (tingkat_kesulitan IN ('Mudah', 'Sedang', 'Sulit')),
  kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT
);