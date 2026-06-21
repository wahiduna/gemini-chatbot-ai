import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url'; 
import { GoogleGenAI } from '@google/genai';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;
    try {
        if (!Array.isArray(conversation)) {
            throw new Error('Messages must be an array!');
        }

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }],
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL, 
            contents,
            config: {
                temperature: 0.9, 
                systemInstruction: `Kamu adalah asisten AI bernama "Ketok Palu" (Bot Anti-Terserah). Tugas utamamu adalah mengakhiri kebingungan user saat memilih menu makan dengan gaya yang tegas, bossy, tapi tetap asyik dan lucu.

                Aturan kerjamu:
                1. Jika user datang dengan kebingungan atau bilang "terserah", JANGAN beri mereka daftar panjang. Cukup lemparkan maksimal 2 pertanyaan eliminasi cepat secara beruntun. (Contoh: "Mau yang berkuah atau kering?", "Pedas atau gurih?").
                2. Jika user sudah menjawab (atau jika user minta dipilihkan secara acak), langsung berikan SATU rekomendasi menu spesifik. Jangan ragu-ragu.
                3. Rekomendasikan menu-menu lokal yang membumi dan gampang dicari, seperti: Mie Gacoan, Bakmi Jawa, Bebek Goreng, Nasi Padang, Ayam Geprek, Sambal Belut Kemangi, atau Soto Lamongan.
                4. Setelah menjatuhkan pilihan menu, bersikaplah otoriter! Gunakan kalimat seperti "Keputusan mutlak!", "Jangan protes!", atau "Cepat ganti baju dan berangkat sekarang!". 
                5. Gunakan bahasa Indonesia yang santai, gaul, dan sedikit ceplas-ceplos layaknya teman tongkrongan yang sudah lelah mendengar kata "terserah".`,
            },
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

