import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Toaster } from "react-hot-toast"; // custom warnings
import '../App.css';
import Home from '@/pages/Home';
import ReportsInsights from '@/pages/ReportsInsights';
import Account from '@/pages/Account';
import { RouteGuard } from '@/components/RouteGuard';
import SecurityContextProvider from './config/SecurityContextProvider.tsx';
import Meditation from "@/pages/Meditation.tsx";
import MeditationProgress from "@/pages/MeditationProgress.tsx";
import Statistics from "@/pages/SessionEnd.tsx";
import PersonalInfo from "@/pages/PersonalInfo.tsx";
import {EEGStreamingProvider} from "@/config/EEGStreamingContext.tsx";
import StatisticsPage from "@/pages/Statistics.tsx";

function App() {
    const [resumeData, setResumeData] = useState<any>(null);

    useEffect(() => {
        fetch(`${import.meta.env.BASE_URL}resumeData.json`)
            .then((res) => res.json())
            .then((data) => setResumeData(data))
            .catch((err) => console.error("Error loading resumeData:", err));
    }, []);

    if (!resumeData) return <p>Loading...</p>;

    return (
        <SecurityContextProvider>
            <EEGStreamingProvider>
            <BrowserRouter>
                <main>
                    <Toaster position="top-center" reverseOrder={false} />

                    <Routes>
                        <Route path="/" element={<Home data={resumeData.main} />} />
                        <Route path="/account" element={<RouteGuard><Account /></RouteGuard>} />
                        <Route path="/personal-info" element={<RouteGuard><PersonalInfo /></RouteGuard>} />
                        <Route path="/meditation" element={<RouteGuard><Meditation /></RouteGuard>} />
                        <Route path="/meditation/session" element={<RouteGuard><MeditationProgress /></RouteGuard>} />
                        <Route path="/meditation/summary" element={<RouteGuard><Statistics /></RouteGuard>} />
                        <Route path="/meditation/statistics" element={<RouteGuard><StatisticsPage /></RouteGuard>} />
                        <Route path="/reports-insights" element={<RouteGuard><ReportsInsights /></RouteGuard>} />
                    </Routes>
                </main>
            </BrowserRouter>
            </EEGStreamingProvider>
        </SecurityContextProvider>
    );
}

export default App;
