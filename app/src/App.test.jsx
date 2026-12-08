import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { expect, test } from 'vitest'
import App from './App.jsx'

const contohResep = {
  id: '1',
  judul: 'Rendang Daging Minang',
  kategori: 'Makanan Utama',
  daerahAsal: 'Sumatera Barat',
  waktuMasak: 180,
  tingkatKesulitan: 'sulit',
}

// Contoh test 1 Tambahkan minimal 5 test buatan sendiri (butir rubrik F1).
test('rute tidak dikenal menampilkan 404', () => {
  render(
    <MemoryRouter initialEntries={['/tidak-ada']}>
      <App />
    </MemoryRouter>,
  )
  expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument()
})

// TEST 2: Kotak pencarian ditampilkan
test('menampilkan kotak pencarian', () => {
  render(<KotakPencarian nilai="" onUbah={() => {}} />)
  expect(screen.getByRole('searchbox')).toBeInTheDocument()
})

// TEST 3: Fungsi pencarian berjalan ketika pengguna mengetik
test('memanggil onUbah ketika pengguna mengetik', () => {
  const onUbah = vi.fn()
  render(<KotakPencarian nilai="" onUbah={onUbah} />)

  fireEvent.change(screen.getByRole('searchbox'), {
    target: { value: 'Rendang' },
  })
  expect(onUbah).toHaveBeenCalledWith('Rendang')
})

// TEST 4: Judul resep dan daerah asal ditampilkan di KartuItem
test('menampilkan judul dan daerah asal resep', () => {
  render(
    <MemoryRouter>
      <KartuItem item={contohResep} />
    </MemoryRouter>,
  )
  expect(screen.getByText('Rendang Daging Minang')).toBeInTheDocument()
  expect(screen.getByText(/Sumatera Barat/)).toBeInTheDocument()
})

// TEST 5: Judul resep mengarah ke halaman detail
test('judul resep memiliki tautan ke halaman detail', () => {
  render(
    <MemoryRouter>
      <KartuItem item={contohResep} />
    </MemoryRouter>,
  )
  expect(
    screen.getByRole('link', { name: 'Rendang Daging Minang' }),
  ).toHaveAttribute('href', '/koleksi/1')
})