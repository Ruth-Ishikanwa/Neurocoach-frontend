import React from "react";
import { useNavigate } from "react-router-dom";

const Dashboard: React.FC = () => {
    const navigate = useNavigate(); // Hook for programmatic navigation

    return (
        <div className="container mx-auto py-10 px-6 text-center">
            <h2 className="text-3xl font-bold text-gray-900">Welcome to Your Dashboard</h2>
            <p className="text-lg text-gray-600 mt-4">Track your progress and access coaching sessions.</p>
            <div className="mt-6 flex flex-col md:flex-row gap-4 justify-center">
                {/* Redirect to Reports-Insights instead of Live Monitoring */}
                <button
                    onClick={() => navigate("/reports-insights")}
                    className="bg-blue-500 text-white px-6 py-3 rounded-md hover:bg-blue-600"
                >
                    View EEG Data
                </button>
                <button
                    onClick={() => navigate("/meditation")}
                    className="bg-green-500 text-white px-6 py-3 rounded-md hover:bg-green-600"
                >
                    Start Coaching Session
                </button>
            </div>
        </div>
    );
};

export default Dashboard;
