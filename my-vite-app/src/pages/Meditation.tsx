import React, { useState } from "react";
import { motion } from "framer-motion";
import { MuseClient } from "muse-js";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const WS_URL = "ws://localhost:5000"; // WebSocket Server

const MeditationSession: React.FC = () => {
    const [isClient, setIsClient] = useState<boolean>(false);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [client, setClient] = useState<MuseClient | null>(null);
    const [ws, setWs] = useState<WebSocket | null>(null);
    const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
    const navigate = useNavigate();

    const connectMuse = async () => {
        const museClient = new MuseClient();
        setClient(museClient);
        try {
            await museClient.connect();
            await museClient.start();
            setIsClient(true);
            console.log("✅ Connected to Muse headband");
        } catch (error) {
            console.error("❌ Error connecting to Muse:", error);
            toast.error("Failed to connect to Muse Headband.");
        }
    };

    const initializeWebSocket = () => {
        if (ws) return; // Avoid reconnecting if already connected
        const socket = new WebSocket(WS_URL);

        socket.onopen = () => {
            console.log("✅ WebSocket connected");
            setWs(socket);
        };

        socket.onclose = () => {
            console.warn("❌ WebSocket disconnected");
            setWs(null);
            toast.error("WebSocket Disconnected. Please restart.");
        };

        socket.onerror = () => {
            console.warn("⚠️ WebSocket error");
            toast.error("WebSocket error. Try reconnecting.");
        };
    };

    const startSession = () => {
        if (!isClient) {
            toast.error("Please connect to Muse S first!");
            return;
        }

        initializeWebSocket(); // Ensure WebSocket is connected

        setIsSessionActive(true);
        setSessionStartTime(Date.now()); // ✅ Capture session start time

        // Send session start time to WebSocket server
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "sessionStart", timestamp: Date.now() }));
        }

        toast.success("Meditation session started! 🧘‍♂️");

        console.log("🧘‍♂️ Meditation session started at:", new Date().toLocaleTimeString());

        // ✅ Navigate to meditation session page after 1 second
        setTimeout(() => {
            navigate("/meditation/session");
        }, 1000);
    };

    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-300 via-purple-400 to-pink-200">
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent z-0"></div>

            {/* 🌟 Glassmorphic Overlay Card */}
            <div className="relative z-10 text-center max-w-lg px-10 py-12 bg-white/10 backdrop-blur-3xl rounded-3xl shadow-xl border border-white/20">
                <motion.h1
                    className="text-5xl font-extrabold text-white drop-shadow-lg"
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                >
                    Let’s Meditate 🧘
                </motion.h1>

                <motion.p
                    className="mt-4 text-lg text-gray-200 drop-shadow"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                >
                    Connect your Muse S headband and find inner peace.
                </motion.p>

                <div className="mt-6 flex flex-col gap-4">
                    <motion.button
                        className={`px-6 py-3 text-white font-semibold rounded-full transition shadow-lg backdrop-blur-md ${
                            isClient ? "bg-green-500 hover:bg-green-600" : "bg-blue-400 hover:bg-blue-600"
                        }`}
                        onClick={connectMuse}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isClient ? "✅ Muse S Connected" : "Connect to Muse S"}
                    </motion.button>

                    <motion.button
                        className="px-6 py-3 bg-black/70 text-white font-semibold rounded-full hover:bg-black/80 transition shadow-lg backdrop-blur-md"
                        onClick={startSession}
                        disabled={isSessionActive}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isSessionActive ? "🧘 Session In Progress" : "Start Meditation"}
                    </motion.button>
                </div>

                <motion.button
                    className="mt-4 p-2 text-white rounded-full hover:bg-gray-400/80 transition shadow-lg backdrop-blur-md"
                    onClick={() => navigate("/")}
                >
                    Go back
                </motion.button>
            </div>
        </section>
    );
};

export default MeditationSession;
