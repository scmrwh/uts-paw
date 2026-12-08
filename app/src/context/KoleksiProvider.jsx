import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = "http://localhost:8000";

const kategoriMap = { 1: 'Makanan Utama', 2: 'Kudapan', 3: 'Minuman', 4: 'Sambal' };
const dapatkanNamaKategori = (id) => kategoriMap[id] || 'Makanan Utama';

const dapatkanKategoriId = (namaKategori) => {
  const map = { 'Makanan Utama': 1, 'Kudapan': 2, 'Minuman': 3, 'Sambal': 4 };
  return map[namaKategori] || 1; 
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function muat() {
      try {
        const res = await fetch(`${API_URL}/items`)
        if (!res.ok) throw new Error(`Gagal memuat data (status ${res.status})`)
        
        const dataDariDatabase = await res.json()
        
        const dataSiapPakai = dataDariDatabase.map(item => ({
          id: item.id,
          judul: item.judul,
          kategori: dapatkanNamaKategori(item.kategori_id), 
          daerahAsal: item.daerah_asal,
          waktuMasak: item.waktu_masak,
          tingkatKesulitan: item.tingkat_kesulitan
        }))

        setItems(dataSiapPakai)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    muat()
  }, [])

  const tambah = async (itemBaru) => {
    try {
      const res = await fetch(`${API_URL}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul: itemBaru.judul,
          daerah_asal: itemBaru.daerahAsal,
          waktu_masak: itemBaru.waktuMasak,
          tingkat_kesulitan: itemBaru.tingkatKesulitan,
          kategori_id: dapatkanKategoriId(itemBaru.kategori)
        })
      })
      
      if (!res.ok) throw new Error("Gagal menambahkan data")
      
      const dataDisimpan = await res.json()
      
      const itemUntukFrontend = {
        id: dataDisimpan.id,
        judul: dataDisimpan.judul,
        kategori: itemBaru.kategori, 
        daerahAsal: dataDisimpan.daerah_asal,
        waktuMasak: dataDisimpan.waktu_masak,
        tingkatKesulitan: dataDisimpan.tingkat_kesulitan
      }

      setItems((lama) => [...lama, itemUntukFrontend])
      return true 
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  const hapus = async (id) => {
    try {
      const res = await fetch(`${API_URL}/items/${id}`, {
        method: "DELETE"
      })
      if (!res.ok) throw new Error("Gagal menghapus data")
      
      setItems((lama) => lama.filter((item) => item.id !== id))
      return true
    } catch (err) {
      setError(err.message)
      return false
    }
  }

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, hapus }}>
      {children}
    </KoleksiContext.Provider>
  )
}