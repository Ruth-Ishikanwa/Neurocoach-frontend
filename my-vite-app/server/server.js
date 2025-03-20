import express from "express";
import cors from "cors";
import textToSpeech from "@google-cloud/text-to-speech";
import dotenv from "dotenv";

dotenv.config(); // Load environment variables

const app = express();
const port = 5001;
app.use(express.json());
app.use(cors());

// Load Google Cloud credentials
const client = new textToSpeech.TextToSpeechClient({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS, // Path to your JSON key
});

// Route to generate speech
app.post("/synthesize", async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ error: "Text is required." });

        const request = {
            input: { text },
            voice: {
                languageCode: "en-US",
                name: "en-US-Chirp3-HD-Zephyr",
                // ssmlGender: "FEMALE",
            },
            audioConfig: { audioEncoding: "MP3", speakingRate: 0.85, pitch: 0 },
        };

        const [response] = await client.synthesizeSpeech(request);
        const audioBase64 = response.audioContent.toString("base64");
        res.json({ audio: `data:audio/mp3;base64,${audioBase64}` });
    } catch (error) {
        console.error("TTS Error:", error);
        res.status(500).json({ error: "Failed to generate speech." });
    }
});

app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});
