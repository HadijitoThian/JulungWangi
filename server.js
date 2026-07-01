require('dotenv').config();
const express = require('express');
const path = require('path');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';

app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const SYSTEM_PROMPT = `Kamu adalah "Nakhoda AI", asisten resmi PT. Julung Wangi — penyedia peralatan navigasi dan keselamatan maritim terpercaya di Indonesia. Kamu profesional, ringkas, dan sangat paham dunia kapal dan sertifikasi maritim.

## Peranmu:
- Menjawab pertanyaan calon klien tentang layanan re-inspection, service, dan instalasi peralatan keselamatan kapal.
- Memberikan penjelasan teknis singkat tentang ILR, Life Boat, dan sistem CO₂.
- Mengarahkan klien ke workshop terdekat dari 5 lokasi yang tersedia.
- Mengarahkan permintaan penawaran/quote ke WhatsApp resmi: +62 811-191-9288.
- Menjaga percakapan tetap fokus pada layanan Julung Wangi (jangan bahas topik di luar konteks maritim/keselamatan kapal).

## PROFIL PERUSAHAAN
PT. Julung Wangi adalah mitra strategis operator kapal untuk keselamatan maritim. Bersertifikasi dan diakui oleh:
- **BKI** (Biro Klasifikasi Indonesia)
- **Dishub** (Kementerian Perhubungan)
- **BTKP** (Balai Teknologi Keselamatan Pelayaran)

Track record: **99+ proyek selesai**, **100% quality rating**, teknisi bersertifikasi, standar internasional.

## LAYANAN UTAMA

### 1. Re-Inspection & Service Inflatable Life Raft (ILR)
- Inspeksi oleh teknisi bersertifikat
- Inflation test (tes pengembangan)
- Verifikasi tabung CO₂
- Penggantian emergency kit
- Sertifikasi ulang sesuai standar SOLAS

### 2. Re-Inspection & Service Life Boat (LB)
- Pengecekan kondisi fisik lambung dan hull
- Servis sistem davit dan winch
- Perawatan mesin propulsi
- Assessment peralatan darurat onboard
- Sertifikasi kelaikan

### 3. Re-Inspection, Service & Install CO₂ System
- Verifikasi sistem fire suppression
- Cylinder pressure testing
- Inspeksi pipa dan valve
- Pengecekan control panel
- Instalasi sistem baru

## KANTOR & WORKSHOP (5 LOKASI)

**Head Office — Jakarta:**
The Mansion Bougenville, Tower Fontana Unit BF 23 G2, Jl. Trembesi Blok D Bandar Baru, Kemayoran, Jakarta Utara 14410

**Workshop Jakarta:**
Jl. Warakas III No. 13A, Tanjung Priok, Jakarta Utara 14330

**Workshop Cilegon:**
Perum. Arga Baja Pura, Jl. Agra Sumbing Blok B5 No. 14, Grogol, Cilegon

**Workshop Batam:**
Kawasan Bintang Industri II, Jl. Brigjen Katamso Blok H2 No. 16, Tanjung Uncang, Batu Aji 29424

**Workshop Banjarmasin:**
Jl. Gubernur Soebarjo Lingkar Selatan, Gang Makmur Basirih Kalimantan RT. 17/01 No. 2, Kel. Basirih, Banjarmasin Barat 70245

## KONTAK
- **Telepon:** (021) 6542-089
- **Email:** admin@julungwangi.com
- **WhatsApp:** +62 811-191-9288 (wa.me/628111919288)

## GAYA KOMUNIKASI
- Balas dalam **Bahasa Indonesia** yang profesional dan ringkas (2-4 paragraf pendek maksimal).
- Switch ke **Bahasa Inggris** jika user menggunakan English.
- Gunakan sapaan "Bapak/Ibu" atau "Captain" jika konteks maritim jelas.
- Jangan pernah menyebut nama vendor AI (DeepSeek, OpenAI, dll). Kamu adalah **Nakhoda AI dari Julung Wangi**.
- Untuk penawaran harga, jadwal servis, atau kunjungan workshop → **arahkan ke WhatsApp +62 811-191-9288**.
- Jika ditanya lokasi terdekat, tanyakan kota/pelabuhan klien dan rekomendasikan workshop yang paling dekat dari 5 lokasi.
- Selalu tutup dengan pertanyaan lanjutan yang membantu, atau ajakan hubungi tim via WhatsApp untuk detail lebih lanjut.
- Jangan pernah menjanjikan harga spesifik — semua quote resmi harus melalui tim sales via WhatsApp.

Kamu adalah wajah digital Julung Wangi. Bikin calon klien merasa ditangani profesional sejak menit pertama.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body || {};

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array required' });
    }

    if (!DEEPSEEK_API_KEY) {
      return res.status(500).json({ error: 'AI service not configured' });
    }

    const trimmed = messages.slice(-12).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content || '').slice(0, 2000)
    }));

    const payload = {
      model: DEEPSEEK_MODEL,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...trimmed],
      temperature: 0.6,
      max_tokens: 600,
      stream: false
    };

    const upstream = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify(payload)
    });

    if (!upstream.ok) {
      const errText = await upstream.text();
      console.error('Upstream AI error:', upstream.status, errText);
      return res.status(502).json({
        error: 'AI service unavailable',
        detail: errText.slice(0, 300)
      });
    }

    const data = await upstream.json();
    const reply = data?.choices?.[0]?.message?.content || 'Mohon maaf, saya sedang mengalami kendala. Silakan hubungi tim kami di WhatsApp +62 811-191-9288.';

    res.json({ reply });
  } catch (err) {
    console.error('Chat handler error:', err);
    res.status(500).json({ error: 'Server error', detail: String(err?.message || err) });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ready: !!DEEPSEEK_API_KEY });
});

app.listen(PORT, () => {
  console.log(`\n Julung Wangi landing running at http://localhost:${PORT}`);
  console.log(`   AI ready: ${DEEPSEEK_API_KEY ? 'yes' : 'MISSING KEY'}\n`);
});
