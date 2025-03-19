import React from "react";
import { useNavigate } from "react-router-dom";
import DefaultLayout from "@/layouts/default.tsx";

const Dashboard: React.FC = () => {
    const navigate = useNavigate(); // Hook for programmatic navigation

    return (
    <DefaultLayout>
        <section className="text-center py-20 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center bg-gradient-to-b from-blue-300 to-green-300">
            <div className="container mx-auto py-10 px-6 text-center">
                <h2 className="text-5xl font-extrabold mb-6 drop-shadow-lg">Welcome to Your Dashboard 🚀</h2>
                <p className="text-lg text-purple-100 max-w-3xl mx-auto font-medium">
                    Track your progress and access personalized coaching sessions.
                </p>
            </div>

            <div className="container mx-auto flex flex-col md:flex-row gap-8 justify-center items-center mt-10">
                {/* EEG Data Card */}
                <div
                    onClick={() => navigate("/reports-insights")}
                    className="flex flex-col items-center justify-center p-8 bg-white/20 shadow-lg rounded-xl hover:bg-white/30 cursor-pointer transition backdrop-blur-lg w-80 h-56"
                >
                    <div className="text-4xl mb-4">📊</div>
                    <h3 className="text-lg font-semibold">View EEG Data</h3>
                </div>

                {/* Meditation Coaching Card */}
                <div
                    onClick={() => navigate("/meditation")}
                    className="flex flex-col items-center justify-center p-8 bg-white/20 shadow-lg rounded-xl hover:bg-white/30 cursor-pointer transition backdrop-blur-lg w-80 h-56"
                >
                    <div className="text-4xl mb-4">🧘</div>
                    <h3 className="text-lg font-semibold">Start Coaching Session</h3>
                </div>
            </div>

            {/* Decorative Waves */}
            <div className="absolute bottom-0 left-0 w-full">
                <svg
                    viewBox="0 0 1440 320"
                    className="w-full text-white"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        fillOpacity="1"
                        d="M0,288L80,272C160,256,320,224,480,213.3C640,203,800,213,960,218.7C1120,224,1280,224,1360,218.7L1440,213.3L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
                    ></path>
                </svg>
            </div>
        </section>
    </DefaultLayout>
    );
};

export default Dashboard;
