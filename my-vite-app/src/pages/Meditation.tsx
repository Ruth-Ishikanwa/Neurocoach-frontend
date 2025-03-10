import React, { useState } from "react";
import { motion } from "framer-motion";
import { MuseClient } from "muse-js";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const MeditationSession: React.FC = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [client, setClient] = useState<MuseClient | null>(null);
    const navigate = useNavigate(); // ✅ Hook for navigation

    const connectMuse = async () => {
        const museClient = new MuseClient();
        setClient(museClient);
        try {
            console.log("✅ Connected to Muse headband");
            setIsConnected(true);
        } catch (error) {
            console.error("❌ Connection refused");
            toast.error("Connection failed. Please try again.");
        }
    };

    const startSession = () => {
        if (!isConnected) {
            toast.error("Please connect to Muse S first!", {
                duration: 3000,
                position: "top-center",
            });
            return;
        }

        setIsSessionActive(true);
        toast.success("Meditation session started! 🧘‍♂️", {
            duration: 3000,
            position: "top-center",
        });

        console.log("Meditation session started... 🧘‍♂️");

        // ✅ Navigate to the session page
        setTimeout(() => {
            navigate("/meditation/session");
        }, 1000); // Delay for a smoother transition
    };

    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-300 via-purple-400 to-pink-200">
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent z-0"></div>

            {/* 🌟 Glassmorphic Overlay Card */}
            <div
                className="relative z-10 text-center max-w-lg px-10 py-12 bg-white/10 backdrop-blur-3xl rounded-3xl shadow-xl border border-white/20">
                <motion.h1
                    className="text-5xl font-extrabold text-white drop-shadow-lg"
                    initial={{opacity: 0, y: -20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 1}}
                >
                    Let’s Meditate 🧘
                </motion.h1>

                <motion.p
                    className="mt-4 text-lg text-gray-200 drop-shadow"
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    transition={{delay: 0.5, duration: 1}}
                >
                    Connect your Muse S headband and find inner peace.
                </motion.p>

                <div className="mt-6 flex flex-col gap-4">
                    <motion.button
                        className={`px-6 py-3 text-white font-semibold rounded-full transition shadow-lg backdrop-blur-md ${
                            isConnected ? "bg-green-500 hover:bg-green-600" : "bg-blue-400 hover:bg-blue-600"
                        }`}
                        onClick={connectMuse}
                        whileTap={{scale: 0.95}}
                    >
                        {isConnected ? "✅ Muse S Connected" : "Connect to Muse S"}
                    </motion.button>

                    <motion.button
                        className="px-6 py-3 bg-black/70 text-white font-semibold rounded-full hover:bg-black/80 transition shadow-lg backdrop-blur-md"
                        onClick={startSession}
                        disabled={isSessionActive}
                        whileTap={{scale: 0.95}}
                    >
                        {isSessionActive ? "🧘 Session In Progress" : "Start Meditation"}
                    </motion.button>
                </div>
                <motion.button className="mt-4 p-2 text-white rounded-full hover:bg-gray-400/80 transition shadow-lg backdrop-blur-md" onClick={() => navigate('/')}>
                    Go back
                </motion.button>
            </div>
        </section>
    );
};

export default MeditationSession;
