import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const SESSION_DURATION = 10; // Meditation duration in seconds

const MeditationProgress: React.FC = () => {
    const [progress, setProgress] = useState(0);
    const navigate = useNavigate();

    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    setTimeout(() => navigate("/meditation/summary"), 2000); // ✅ Redirect to summary
                    return 100;
                }
                return prev + (100 / SESSION_DURATION);
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [navigate]);

    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-700 text-white">
            <motion.div
                className="text-center max-w-md px-10 py-12 bg-white/20 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
            >
                <motion.h1
                    className="text-4xl font-extrabold drop-shadow-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 1 }}
                >
                    🧘 Meditation In Progress
                </motion.h1>

                <p className="mt-4 text-lg text-gray-200 drop-shadow">
                    Relax, breathe, and focus. Your session will complete in{" "}
                    <strong>{Math.ceil((100 - progress) * (SESSION_DURATION / 100))} seconds</strong>.
                </p>

                {/* Progress Bar */}
                <div className="w-full bg-white/30 rounded-full h-4 mt-6 overflow-hidden">
                    <motion.div
                        className="h-full bg-green-500 rounded-full"
                        style={{ width: `${progress}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1 }}
                    />
                </div>

                {/* Completion Message */}
                {progress >= 100 && (
                    <motion.p
                        className="mt-4 text-lg text-green-300 font-semibold"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1 }}
                    >
                        🎉 Meditation complete! Redirecting...
                    </motion.p>
                )}
            </motion.div>
        </section>
    );
};

export default MeditationProgress;
