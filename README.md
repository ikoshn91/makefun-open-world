# Nusantara Sails

[![make.fun bounty](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/ikoshn91/makefun-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/ikoshn91/makefun-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

Open world kepulauan 2D top-down yang cerah: jalan kaki di 7 pulau berwarna,
naik perahu layar di dok kayu, berlayar mengikuti rute emas, dan selesaikan
6 misi antar barang antar pulau — dari Peti Rempah sampai Bunga Anggrek.

Dibuat untuk make.fun bounty `best-open-world-game-20261224-0000`.
Offline, tanpa library eksternal: canvas 2D + JavaScript modules biasa.

## Cara main

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Atau buka `game/index.html` lewat server statis apa pun.

1. Klik **MULAI BERLAYAR** (atau tekan Enter).
2. Jalan ke pasar pulau untuk mengambil barang misi (tanda `!` emas).
3. Pergi ke dok kayu, tekan **E** untuk naik perahu.
4. Berlayar mengikuti garis rute emas ke pulau tujuan, dekati doknya, tekan **E** untuk turun.
5. Antar barang ke penerima di pasar. Ulangi sampai 6 misi selesai dan jadi Kapten Legendaris!

## Kontrol

| Input | Aksi |
|---|---|
| WASD / tombol panah | Bergerak (jalan kaki / berlayar) |
| E / Spasi | Naik / turun perahu di dok |
| Klik mouse | Pasang waypoint (pemain/perahu mengikutinya); klik perahu untuk naik |
| M | Peta besar kepulauan + daftar misi |
| Tombol PETA / MISI | Peta besar / panel daftar misi |
| Enter | Mulai / main lagi |

## Dunia & misi

7 pulau berlandmark: Pelabuhan Pinisi (Menara Jam), Pulau Pelangi (Jembatan Pelangi),
Pasar Rempah (Kedai Rempah), Gunung Api (Kawah Api), Karang Mercusuar (Mercusuar),
Kuil Batu (Gapura Batu), dan Teluk Koral (Karang Koral) —
lengkap dengan rumah berwarna, pohon kelapa, NPC, perahu lalu lintas, camar,
bayangan awan, minimap, kompas, dan HUD misi.

| # | Barang | Dari | Ke | Hadiah |
|---|---|---|---|---|
| 1 | Peti Rempah | Pelabuhan Pinisi | Pasar Rempah | 120 koin |
| 2 | Karung Kopi | Pasar Rempah | Gunung Api | 150 koin |
| 3 | Gulungan Kain | Gunung Api | Kuil Batu | 180 koin |
| 4 | Minyak Kelapa | Kuil Batu | Karang Mercusuar | 160 koin |
| 5 | Kotak Mutiara | Karang Mercusuar | Pulau Pelangi | 200 koin |
| 6 | Bunga Anggrek | Pulau Pelangi | Teluk Koral | 240 koin |

## Struktur

- `game/index.html` + `game/src/` — `config.js` (data pulau/misi), `world.js`
  (simulasi & misi), `render.js` (semua gambar canvas), `input.js`, `audio.js`
  (WebAudio), `shots.js` (adegan screenshot deterministik), `main.js` (loop).
- `main.ts` — menyalin `game/` + `screenshots/` ke output dan menulis `dossier.json`.
- `screenshots/` — 4 screenshot render asli dari game (`?shot=cover|sail|play|map&seed=1`).
