import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { 
  judul: '', 
  kategori: 'Makanan Utama', 
  daerahAsal: '', 
  waktuMasak: '', 
  tingkatKesulitan: 'Mudah' 
}

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')

   // --- State untuk Fitur AI ---
  const [aiMemuat, setAiMemuat] = useState(false)
  const [aiGalat, setAiGalat] = useState('')
  const [aiKeyakinan, setAiKeyakinan] = useState('')
  const kendaliAI = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

   // --- Fungsi Meminta Saran AI ---
  const mintaSaranAI = async () => {
    if (!form.judul) {
      setAiGalat('Isi judul resep terlebih dahulu sebelum meminta saran AI.')
      return
    }

    kendaliAI.current = new AbortController()
    setAiMemuat(true)
    setAiGalat('')
    setAiKeyakinan('')

    try {
      const res = await fetch('http://localhost:8000/ai/saran-kategori', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul: form.judul }),
        signal: kendaliAI.current.signal,
      })

      if (!res.ok) throw new Error(`Gagal meminta saran (kode ${res.status})`)
      
      const data = await res.json()
      // Otomatis ubah dropdown kategori sesuai saran AI
      setForm((prev) => ({ ...prev, kategori: data.kategori }))
      setAiKeyakinan(data.keyakinan)

    } catch (err) {
      if (err.name !== 'AbortError') {
        setAiGalat('Server AI tidak terjangkau atau gagal memproses.')
      }
    } finally {
      setAiMemuat(false)
    }
  }

  const simpan = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    
    // Panggil API lewat fungsi tambah 
    const sukses = await tambah({ ...form, judul: form.judul.trim() })
    
    if (sukses) {
      navigate('/koleksi')
    } else {
      setGalat('Gagal menyimpan ke database. Pastikan server backend menyala.')
    }
  }
  
  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Resep</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

{/* --- TOMBOL SARAN AI --- */}
      <div style={{ marginTop: '10px', marginBottom: '20px', padding: '10px', backgroundColor: '#f0f8ff', border: '1px solid #add8e6' }}>
        <p style={{ margin: '0 0 10px 0', fontSize: '14px' }}>
          <em>Bingung pilih kategori? Klik tombol di bawah.</em>
        </p>
        <button type="button" onClick={mintaSaranAI} disabled={aiMemuat}>
          {aiMemuat ? 'Meminta Saran AI...' : '✨ Saran AI'}
        </button>
        
        {aiMemuat && (
          <button 
            type="button" 
            onClick={() => kendaliAI.current?.abort()} 
            style={{ marginLeft: '10px', color: 'red' }}
          >
            Batalkan
          </button>
        )}

        {aiGalat && <p role="alert" style={{color: 'red', fontSize: '14px'}}>{aiGalat}</p>}

        {aiKeyakinan && (
          <div style={{ marginTop: '10px' }}>
            <p style={{ fontSize: '14px', fontStyle: 'italic' }}>
              <strong>Label AI:</strong> Kategori di bawah disarankan oleh AI (Keyakinan: {aiKeyakinan}). Periksa dan edit jika perlu.
            </p>
            {aiKeyakinan === 'rendah' && (
              <p role="alert" style={{color: 'orange', fontSize: '14px'}}>
                ⚠️ Peringatan: Keyakinan AI rendah. Mohon periksa ulang kategori secara manual!
              </p>
            )}
          </div>
        )}
      </div>
      {/* --- AKHIR BAGIAN SARAN AI --- */}
      
      <label htmlFor="kategori">Kategori</label>
      {/* Dropdown ini otomatis berubah saat AI memberi saran, tapi tetap bisa diedit manual */}
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        <option>Makanan Utama</option>
        <option>Kudapan</option>
        <option>Sambal</option>
        <option>Minuman</option>
      </select>

      <label htmlFor="daerahAsal">Daerah Asal</label>
      <input id="daerahAsal" name="daerahAsal" value={form.daerahAsal} onChange={ubah} />

      <label htmlFor="waktuMasak">Waktu Masak</label>
      <input id="waktuMasak" name="waktuMasak" type="text" placeholder="Contoh: 45 menit" value={form.waktuMasak} onChange={ubah} />

      <label htmlFor="tingkatKesulitan">Tingkat Kesulitan</label>
      <select id="tingkatKesulitan" name="tingkatKesulitan" value={form.tingkatKesulitan} onChange={ubah}>
        <option value="Mudah">Mudah</option>
        <option value="Sedang">Sedang</option>
        <option value="Sulit">Sulit</option>
      </select>

      <button type="submit">Simpan</button>
    </form>
  )
}