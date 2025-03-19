import React from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import {useEEGStreaming} from "@/config/EEGStreamingContext.tsx";

const MeditationSession: React.FC = () => {
    const { connectMuse, startStreaming, stopStreaming, wsRef, isStreaming, isClientConnected} = useEEGStreaming();
    const navigate = useNavigate();

    const startSession = () => {
        if (!isClientConnected) {
            toast.error("Please connect to Muse S first!");
            return;
        }

        startStreaming(); // ✅ Start streaming EEG data

        // ✅ Ensure WebSocket is open before sending sessionStart
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
                type: "sessionStart",
                timestamp: Date.now()
            }));
            console.log("📡 Sent sessionStart event to backend.");
        } else {
            toast.error("WebSocket is not connected. Try again.");
            return;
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
                            isClientConnected ? "bg-green-500 hover:bg-green-600" : "bg-blue-400 hover:bg-blue-600"
                        }`}
                        onClick={() => navigate("/reports-insights")}
                        whileTap={{ scale: 0.95 }}
                    >
                        {isClientConnected ? "✅ Muse S Connected" : "Connect to Muse S"}
                    </motion.button>

                    <motion.button
                        className="px-6 py-3 bg-black/70 text-white font-semibold rounded-full hover:bg-black/80 transition shadow-lg backdrop-blur-md"
                        onClick={startSession}
                        whileTap={{ scale: 0.95 }}
                    >
                         Start Meditation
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
