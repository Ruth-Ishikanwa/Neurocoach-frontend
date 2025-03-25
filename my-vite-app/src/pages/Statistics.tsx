import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useSearchParams } from "react-router-dom";
import Chart from "chart.js/auto";
import zoomPlugin from "chartjs-plugin-zoom";

const apiUrl = import.meta.env.VITE_LOCAL_BASE_URL;

type RelaxationPoint = {
    timestamp: string;
    score: string;
    alpha: string;
    theta: string;
    beta: string;
};

type RelaxationResponse = {
    relaxationPoints: RelaxationPoint[];
    count: number;
    message: string;
};

const StatisticsPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    const [sessionId, setSessionId] = useState<string | null>(searchParams.get("sessionId"));
    const [stats, setStats] = useState<any>(null);
    const [relaxationPoints, setRelaxationPoints] = useState<RelaxationPoint[]>([]);
    const [relaxationMessage, setRelaxationMessage] = useState<string | null>(null);
    const [eegData, setEegData] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [activeWave, setActiveWave] = useState<string | null>(null);
    const [selectedPoint, setSelectedPoint] = useState<RelaxationPoint | null>(null);

    const chartRef = useRef<HTMLCanvasElement | null>(null);
    const eegChart = useRef<Chart | null>(null);

    const brainwaveDescriptions = {
        Delta: "Delta waves (0.5–4 Hz) are the slowest and associated with deep sleep and restorative healing.",
        Theta: "Theta waves (4–8 Hz) indicate deep relaxation, meditation, and creativity.",
        Alpha: "Alpha waves (8–12 Hz) reflect calmness, relaxation, and a peaceful mind.",
        Beta: "Beta waves (12–30 Hz) are linked to active thinking, focus, and problem solving.",
        Gamma: "Gamma waves (30–100 Hz) represent high-level cognitive processing and attention."
    };

    const waveColors = {
        Delta: { bg: "bg-purple-900", text: "text-purple-300", border: "border-purple-700", color: "#6A0572" },
        Theta: { bg: "bg-pink-900", text: "text-pink-300", border: "border-pink-700", color: "#cb84ad" },
        Alpha: { bg: "bg-blue-900", text: "text-blue-300", border: "border-blue-700", color: "#9AC5F4" },
        Beta: { bg: "bg-green-900", text: "text-green-300", border: "border-green-700", color: "#56e07f" },
        Gamma: { bg: "bg-indigo-900", text: "text-indigo-300", border: "border-indigo-700", color: "#93B5C6" }
    };

    // Fetch latest session if no sessionId in URL
    useEffect(() => {
        if (!sessionId) {
            setLoading(true);
            axios.get(`${apiUrl}/api/eeg/session/latest`)
                .then(response => setSessionId(response.data))
                .catch(error => {
                    console.error("Error fetching latest session:", error);
                    setError("Could not fetch the latest session. Please try again later.");
                    setLoading(false);
                });
        }
    }, [sessionId]);

    // Fetch stats, relaxation points, and EEG data
    useEffect(() => {
        if (!sessionId) return;

        setLoading(true);

        Promise.all([
            axios.get(`${apiUrl}/api/stats/session/${sessionId}`),
            axios.get(`${apiUrl}/api/stats/session/${sessionId}/relaxationPoints`),
            axios.get(`${apiUrl}/api/stats/session/${sessionId}/data`)
        ])
            .then(([statsRes, relaxationRes, dataRes]) => {
                setStats(statsRes.data);

                // Handle the new relaxation points response format
                const relaxData = relaxationRes.data as RelaxationResponse;
                setRelaxationPoints(relaxData.relaxationPoints || []);
                setRelaxationMessage(relaxData.message || null);

                setEegData(dataRes.data);

                // Set the first relaxation point as selected by default if available
                if (relaxData.relaxationPoints && relaxData.relaxationPoints.length > 0) {
                    setSelectedPoint(relaxData.relaxationPoints[0]);
                }

                setLoading(false);
            })
            .catch(err => {
                console.error("Error fetching data:", err);
                setError("Failed to load meditation data. Please try again later.");
                setLoading(false);
            });
    }, [sessionId]);

    // Create chart once EEG data is ready
    useEffect(() => {
        if (!chartRef.current || eegData.length === 0) return;

        const ctx = chartRef.current.getContext("2d");
        if (!ctx) return;

        const labels = eegData.map(d => new Date(d.timestamp).toLocaleTimeString());
        const bandData = {
            Delta: eegData.map(d => d.delta),
            Theta: eegData.map(d => d.theta),
            Alpha: eegData.map(d => d.alpha),
            Beta: eegData.map(d => d.beta),
            Gamma: eegData.map(d => d.gamma)
        };

        if (eegChart.current) {
            eegChart.current.destroy();
        }

        // Prepare relaxation point annotations if available
        const annotations: any = {};

        if (relaxationPoints && relaxationPoints.length > 0) {
            relaxationPoints.forEach((point, index) => {
                const pointTime = new Date(point.timestamp).toLocaleTimeString();
                const pointIndex = labels.indexOf(pointTime);

                if (pointIndex !== -1) {
                    annotations[`relaxationPoint${index}`] = {
                        type: 'line',
                        xMin: pointIndex,
                        xMax: pointIndex,
                        borderColor: 'rgba(255, 215, 0, 0.8)',
                        borderWidth: 2,
                        label: {
                            display: true,
                            content: `R${index + 1}: ${point.score}`,
                            position: 'start',
                            backgroundColor: 'rgba(0, 0, 0, 0.7)',
                            font: {
                                size: 12
                            }
                        }
                    };
                }
            });
        }

        eegChart.current = new Chart(ctx!, {
            type: "line",
            data: {
                labels,
                datasets: [
                    {
                        label: "Delta (0.5-4 Hz)",
                        data: bandData.Delta,
                        borderColor: waveColors.Delta.color,
                        backgroundColor: `${waveColors.Delta.color}22`,
                        fill: true,
                        tension: 0.3,
                        borderWidth: 2
                    },
                    {
                        label: "Theta (4-8 Hz)",
                        data: bandData.Theta,
                        borderColor: waveColors.Theta.color,
                        backgroundColor: `${waveColors.Theta.color}22`,
                        fill: true,
                        tension: 0.3,
                        borderWidth: 2
                    },
                    {
                        label: "Alpha (8-12 Hz)",
                        data: bandData.Alpha,
                        borderColor: waveColors.Alpha.color,
                        backgroundColor: `${waveColors.Alpha.color}22`,
                        fill: true,
                        tension: 0.3,
                        borderWidth: 2
                    },
                    {
                        label: "Beta (12-30 Hz)",
                        data: bandData.Beta,
                        borderColor: waveColors.Beta.color,
                        backgroundColor: `${waveColors.Beta.color}22`,
                        fill: true,
                        tension: 0.3,
                        borderWidth: 2
                    },
                    {
                        label: "Gamma (30-100 Hz)",
                        data: bandData.Gamma,
                        borderColor: waveColors.Gamma.color,
                        backgroundColor: `${waveColors.Gamma.color}22`,
                        fill: true,
                        tension: 0.3,
                        borderWidth: 2
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false,
                },
                scales: {
                    x: {
                        title: { display: true, text: "Time", color: "#E2E8F0" },
                        grid: { color: "rgba(255, 255, 255, 0.1)" },
                        ticks: { color: "#E2E8F0" }
                    },
                    y: {
                        title: { display: true, text: "Band Power (μV²)", color: "#E2E8F0" },
                        min: 30,
                        max: 150,
                        grid: { color: "rgba(255, 255, 255, 0.1)" },
                        ticks: { color: "#E2E8F0" }
                    }
                },
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: "#E2E8F0",
                            usePointStyle: true,
                            padding: 20,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: "rgba(15, 23, 42, 0.8)",
                        borderColor: "rgba(148, 163, 184, 0.2)",
                        borderWidth: 1,
                        padding: 12,
                        titleFont: {
                            size: 14,
                            weight: "bold"
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y.toFixed(2)} μV²`;
                            }
                        }
                    },
                    annotation: {
                        annotations: annotations
                    },
                    zoom: {
                        pan: {
                            enabled: true,
                            mode: "x",
                            modifierKey: "ctrl",
                            onPanComplete: () => {
                                // Add visual feedback when panning is complete
                            }
                        },
                        zoom: {
                            enabled: true,
                            mode: "xy",
                            wheel: {
                                enabled: true
                            },
                            pinch: {
                                enabled: true
                            }
                        },
                        limits: {
                            y: {
                                min: 0,
                                max: 200
                            }
                        }
                    }
                }
            },
            plugins: [zoomPlugin]
        });
    }, [eegData, relaxationPoints]);

    // Function to get stat change indicator
    const getStatIndicator = (value: number) => {
        if (value > 100) return "↑";
        if (value < 80) return "↓";
        return "•";
    };

    // Function to get stat color class based on value
    const getStatColorClass = (value: number, type: string) => {
        if (type === "Alpha" || type === "Theta") {
            return value > 90 ? "text-green-400" : "text-white";
        }
        if (type === "Beta") {
            return value > 100 ? "text-yellow-400" : "text-white";
        }
        return "text-white";
    };

    const handleWaveClick = (wave: string) => {
        setActiveWave(activeWave === wave ? null : wave);
    };

    const handlePointSelection = (point: RelaxationPoint) => {
        setSelectedPoint(selectedPoint?.timestamp === point.timestamp ? null : point);
    };

    const formatTimestamp = (timestamp: string) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString();
    };

    if (error) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-gray-800 text-white px-4">
                <div className="text-center bg-red-900/50 p-6 rounded-lg shadow-lg max-w-md">
                    <h2 className="text-2xl mb-4">❌ Error</h2>
                    <p>{error}</p>
                    <button
                        className="mt-4 bg-indigo-600 hover:bg-indigo-700 px-6 py-2 rounded-lg transition-colors"
                        onClick={() => window.location.reload()}
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white px-4 py-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                    🧠 EEG Meditation Insights
                </h1>
                <p className="text-gray-300 max-w-xl mx-auto mt-2">
                    Visualizing your brainwave patterns during meditation to help you understand your mental states
                </p>
            </header>

            {loading ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-400 mb-4"></div>
                    <p className="text-gray-300">Loading your meditation data...</p>
                </div>
            ) : (
                <div className="flex-1 flex flex-col gap-8 max-w-6xl mx-auto w-full">
                    {/* Relaxation Points Highlight */}
                    {relaxationPoints && relaxationPoints.length > 0 && (
                        <div className="bg-gradient-to-r from-blue-900/60 to-purple-900/60 p-4 rounded-lg shadow-lg backdrop-blur-sm border border-blue-700/30">
                            <div className="text-center text-lg mb-2">
                                <span className="mr-2 text-2xl">🧘</span>
                                <span className="font-semibold text-blue-300">{relaxationMessage}</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                                {relaxationPoints.map((point, index) => (
                                    <div
                                        key={index}
                                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                                            selectedPoint?.timestamp === point.timestamp
                                                ? 'bg-blue-800/50 border-blue-400'
                                                : 'bg-blue-900/20 border-blue-800/50 hover:bg-blue-800/30'
                                        }`}
                                        onClick={() => handlePointSelection(point)}
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <div className="text-sm text-blue-300">Relaxation {index + 1}</div>
                                            <div className="font-mono text-amber-300">Score: {point.score}</div>
                                        </div>
                                        <div className="font-medium">{formatTimestamp(point.timestamp)}</div>

                                        {selectedPoint?.timestamp === point.timestamp && (
                                            <div className="mt-2 grid grid-cols-3 gap-2 pt-2 border-t border-blue-700/50 text-xs">
                                                <div className="text-center">
                                                    <div className={waveColors.Alpha.text}>Alpha</div>
                                                    <div>{point.alpha} μV²</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className={waveColors.Theta.text}>Theta</div>
                                                    <div>{point.theta} μV²</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className={waveColors.Beta.text}>Beta</div>
                                                    <div>{point.beta} μV²</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Left Column: Wave Stats */}
                        <div className="lg:col-span-1">
                            <div className="bg-gray-800/70 backdrop-blur-md rounded-lg shadow-xl overflow-hidden border border-gray-700/50">
                                <div className="p-4 border-b border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700">
                                    <h2 className="text-xl font-semibold">Brainwave Analysis</h2>
                                </div>
                                <div className="divide-y divide-gray-700">
                                    {stats && Object.entries(brainwaveDescriptions).map(([wave, desc], index) => {
                                        const waveKey = `avg${wave}` as keyof typeof stats;
                                        const value = stats[waveKey].toFixed(2);
                                        return (
                                            <div
                                                key={wave}
                                                className={`p-4 hover:bg-gray-700/30 transition-colors cursor-pointer ${activeWave === wave ? waveColors[wave as keyof typeof waveColors].bg : ''}`}
                                                onClick={() => handleWaveClick(wave)}
                                            >
                                                <div className="flex items-center justify-between mb-1">
                                                    <h3 className={`font-semibold ${waveColors[wave as keyof typeof waveColors].text}`}>
                                                        {wave}
                                                    </h3>
                                                    <div className={`font-mono ${getStatColorClass(parseFloat(value), wave)}`}>
                                                        {value} μV² <span>{getStatIndicator(parseFloat(value))}</span>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-gray-400">{desc}</p>
                                                {activeWave === wave && (
                                                    <div className="mt-3 text-sm bg-black/20 p-3 rounded border-l-2 border-blue-400">
                                                        {wave === "Alpha" || wave === "Theta" ?
                                                            `Higher ${wave} values indicate deeper meditation states. Your level is ${parseFloat(value) > 90 ? "excellent" : parseFloat(value) > 80 ? "good" : "moderate"}.` :
                                                            `${wave} waves play a role in your mental activity. Your current levels are within normal meditation ranges.`
                                                        }
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Chart */}
                        <div className="lg:col-span-2">
                            <div className="bg-gray-800/70 backdrop-blur-md rounded-lg shadow-xl overflow-hidden border border-gray-700/50 h-full">
                                <div className="p-4 border-b border-gray-700 bg-gradient-to-r from-gray-800 to-gray-700 flex justify-between items-center">
                                    <h2 className="text-xl font-semibold">Brainwave Patterns</h2>
                                    <div className="text-xs text-gray-400">Tip: Hold Ctrl while scrolling to zoom</div>
                                </div>
                                <div className="p-4 h-4/5">
                                    <canvas ref={chartRef}></canvas>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Insights Panel */}
                    {stats && (
                        <div className="bg-gray-800/70 backdrop-blur-md rounded-lg shadow-xl p-6 border border-gray-700/50">
                            <h2 className="text-xl font-semibold mb-4">Meditation Insights</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-blue-900/30 p-4 rounded-lg border border-blue-800/50">
                                    <h3 className="font-semibold text-blue-300 mb-2">Relaxation Level</h3>
                                    <p className="text-gray-300">
                                        {stats.avgAlpha > 90 ?
                                            "Your alpha waves indicate a deeply relaxed state, ideal for meditation." :
                                            stats.avgAlpha > 75 ?
                                                "You achieved a moderate relaxation state, showing good progress." :
                                                "Your relaxation level has room for improvement. Try focusing on your breath more."}
                                    </p>
                                </div>
                                <div className="bg-purple-900/30 p-4 rounded-lg border border-purple-800/50">
                                    <h3 className="font-semibold text-purple-300 mb-2">Mental State</h3>
                                    <p className="text-gray-300">
                                        {stats.avgBeta < 90 && stats.avgTheta > 85 ?
                                            "You've achieved a good balance between alertness and relaxation." :
                                            stats.avgBeta > 100 ?
                                                "Your mind may be somewhat active. Try deeper breathing techniques." :
                                                "Your brain patterns suggest a neutral mental state."}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            <footer className="mt-8 text-center text-gray-500 text-sm">
                <p>Your meditation data is analyzed to help improve your practice</p>
            </footer>
        </div>
    );
};

export default StatisticsPage;
