import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const MeditationSummary: React.FC = () => {
    const navigate = useNavigate();

    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-400 via-purple-300 to-pink-300 text-white">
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
                    🎉 Meditation Complete!
                </motion.h1>

                <p className="mt-4 text-lg text-gray-600 drop-shadow">
                    You just finished a **peaceful** meditation session. Keep track of your progress!
                </p>

                {/* Button to Meditation Statistics */}
                <motion.button
                    className="mt-6 px-6 py-3 bg-blue-500 text-white font-semibold rounded-full hover:bg-blue-600 transition shadow-lg backdrop-blur-md"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate("/meditation/statistics")}
                >
                    📊 View Meditation Statistics
                </motion.button>

                {/* Button to Go Back */}
                <motion.button
                    className="mt-4 px-6 py-3 bg-gray-700 text-white font-semibold rounded-full hover:bg-gray-800 transition shadow-lg backdrop-blur-md"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate("/meditation")}
                >
                    🔄 Start Another Session
                </motion.button>
            </motion.div>
        </section>
    );
};

export default MeditationSummary;
