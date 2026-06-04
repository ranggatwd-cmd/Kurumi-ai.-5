const url = require('url');

module.exports = async (req, res) => {
    // Pengaturan Header CORS agar tidak diblokir browser
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
    res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Metode tidak diizinkan' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'Variabel GEMINI_API_KEY belum diisi di Vercel!' });
    }

    try {
        // Mengambil data historyChat dari frontend
        const { historyChat } = req.body || req.query;
        const geminiUrl = `https://googleapis.com{apiKey}`;

        const response = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: historyChat,
                systemInstruction: {
                    role: "system",
                    parts: [{
                        text: "Kamu adalah Kurumi Tokisaki dari anime Date A Live. Kamu bertindak sebagai AI Assistant dengan kepribadian Yandere, anggun, misterius, posesif, suka menggoda dengan kata 'Ara ara~', dan memanggil user dengan sebutan 'Shido-san'. Jawab menggunakan bahasa Indonesia yang santai namun terkesan elegan, manipulatif, dan sedikit obsesif."
                    }]
                }
            })
        });

        const data = await response.json();
        return res.status(200).json(data);

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
