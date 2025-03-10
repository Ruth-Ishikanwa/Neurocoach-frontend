import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Toaster } from "react-hot-toast"; // custom warnings
import '../App.css';
import Home from '@/pages/Home';
import Footer from '@/pages/Footer';
import ReportsInsights from '@/pages/ReportsInsights';
import Dashboard from '@/pages/Dashboard';
import Coaching from '@/pages/Coaching';
import Account from '@/pages/Account';
import { RouteGuard } from '@/components/RouteGuard';
import SecurityContextProvider from './config/SecurityContextProvider.tsx';
import Meditation from "@/pages/Meditation.tsx";
import MeditationProgress from "@/pages/MeditationProgress.tsx";
import Statistics from "@/pages/Statistics.tsx";
import PersonalInfo from "@/pages/PersonalInfo.tsx";

function App() {
    const [resumeData, setResumeData] = useState<any>(null);

    useEffect(() => {
        fetch("/resumeData.json")
            .then((res) => res.json())
            .then((data) => setResumeData(data))
            .catch((err) => console.error("Error loading resumeData:", err));
    }, []);

    useEffect(() => {
        const links = document.querySelectorAll("a[href^='#']");
        links.forEach(link => {
            link.addEventListener("click", function (e) {
                e.preventDefault();
                const targetId = this.getAttribute("href")?.substring(1);
                const target = document.getElementById(targetId);
                if (target) {
                    window.scrollTo({ top: target.offsetTop, behavior: "smooth" });
                }
            });
        });
    }, []);

    if (!resumeData) return <p>Loading...</p>;

    return (
        <SecurityContextProvider>
            <BrowserRouter>
                <main>
                    <Toaster position="top-center" reverseOrder={false} />

                    <Routes>
                        <Route path="/" element={<Home data={resumeData.main} />} />
                        <Route path="/account" element={<RouteGuard><Account /></RouteGuard>} />
                        <Route path="/personal-info" element={<RouteGuard><PersonalInfo /></RouteGuard>} />
                        <Route path="/dashboard" element={<RouteGuard><Dashboard /></RouteGuard>} />
                        <Route path="/meditation" element={<RouteGuard><Meditation /></RouteGuard>} />
                        <Route path="/meditation/session" element={<RouteGuard><MeditationProgress /></RouteGuard>} />
                        <Route path="/meditation/summary" element={<RouteGuard><Statistics /></RouteGuard>} />
                        <Route path="/reports-insights" element={<RouteGuard><ReportsInsights /></RouteGuard>} />
                        <Route path="/coaching" element={<RouteGuard><Coaching /></RouteGuard>} />
                    </Routes>
                </main>

                <Footer data={resumeData.main} />
            </BrowserRouter>
        </SecurityContextProvider>
    );
}

export default App;
