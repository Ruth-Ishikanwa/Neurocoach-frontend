import React, { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { MuseClient } from "muse-js";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const MeditationSession: React.FC = () => {
    const [isConnected, setIsConnected] = useState(false);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [client, setClient] = useState(null);
    const [meditationText, setMeditationText] = useState("");
    const [timeRemaining, setTimeRemaining] = useState(180); // 3 minutes in seconds
    const [progress, setProgress] = useState(0);
    const wsRef = useRef<WebSocket | null>(null);
    const navigate = useNavigate();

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

    const connectToWebSocket = () => {
        try {
            const ws = new WebSocket("ws://localhost:5000");

            ws.onopen = () => {
                console.log("✅ Connected to EEG WebSocket");
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.meditation_guidance) {
                        setMeditationText(data.meditation_guidance);
                    }
                } catch (error) {
                    console.error("Failed to parse WebSocket message", error);
                }
            };

            ws.onerror = (error) => {
                console.error("WebSocket error:", error);
            };

            ws.onclose = () => {
                console.log("WebSocket connection closed");
            };

            wsRef.current = ws;
        } catch (error) {
            console.error("Failed to connect to WebSocket:", error);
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
        connectToWebSocket();

        // Navigate to the session page
        navigate("/meditation/session");
    };

    // Timer effect for session countdown
    useEffect(() => {
        let timer;

        if (isSessionActive && timeRemaining > 0) {
            timer = setInterval(() => {
                setTimeRemaining(prev => prev - 1);
                setProgress((180 - (timeRemaining - 1)) / 180 * 100);
            }, 1000);
        }

        return () => clearInterval(timer);
    }, [isSessionActive, timeRemaining]);


    // Cleanup WebSocket on unmount
    useEffect(() => {
        return () => {
            const ws = wsRef.current;
            if (ws !== null) {
                ws.close();
            }
        };
    }, []);

    // Session page content
    if (isSessionActive) {
        return (
            <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-500 via-purple-500 to-indigo-600">
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent z-0"></div>

                <motion.div
                    className="relative z-10 text-center w-4/5 max-w-2xl px-8 py-10 bg-purple-400/30 backdrop-blur-3xl rounded-3xl shadow-xl border border-white/20"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <motion.div
                        className="flex items-center justify-center mb-4"
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="text-4xl mr-3">🧘</span>
                        <h1 className="text-4xl md:text-5xl font-bold text-white">Meditation In Progress</h1>
                    </motion.div>

                    <p className="text-lg text-white/90 mb-6">
                        Relax, breathe, and focus. Your session will complete in {timeRemaining} seconds.
                    </p>

                    {/* Progress bar */}
                    <div className="w-full h-3 bg-purple-200/50 rounded-full mb-8">
                        <div
                            className="h-full bg-green-400 rounded-full"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>

                    {/* Meditation guidance text */}
                    <div className="meditation-guidance mt-6 overflow-y-auto max-h-60 p-4 bg-white/10 backdrop-blur-md rounded-2xl">
                        <motion.div
                            className="text-white/90 font-serif leading-relaxed tracking-wide"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3, duration: 1 }}
                        >
                            {meditationText ? (
                                <p className="text-lg italic">{meditationText}</p>
                            ) : (
                                <p className="text-lg italic">Close your eyes. Take a deep breath in... and slowly exhale. Your personalized guidance is loading...</p>
                            )}
                        </motion.div>
                    </div>
                </motion.div>
            </section>
        );
    }

    // Initial connection page content
    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-300 via-purple-400 to-pink-200">
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent z-0"></div>

            {/* Glassmorphic Overlay Card */}
            <div
                className="relative z-10 text-center max-w-lg px-10 py-12 bg-white/10 backdrop-blur-3xl rounded-3xl shadow-xl border border-white/20">
                <motion.h1
                    className="text-5xl font-extrabold text-white drop-shadow-lg"
                    initial={{opacity: 0, y: -20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{duration: 1}}
                >
                    Let's Meditate 🧘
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
                <motion.button
                    className="mt-4 p-2 text-white rounded-full hover:bg-gray-400/80 transition shadow-lg backdrop-blur-md"
                    onClick={() => navigate('/')}
                >
                    Go back
                </motion.button>
            </div>
        </section>
    );
};

export default MeditationSession;