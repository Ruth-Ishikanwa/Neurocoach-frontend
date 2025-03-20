import React, { useRef, useEffect } from "react";
import Chart from "chart.js/auto";
import zoomPlugin from "chartjs-plugin-zoom";
import { useEEGStreaming } from "@/config/EEGStreamingContext.tsx";

const EEGMonitor: React.FC = () => {
    const { connectMuse, startStreaming, stopStreaming, wsRef, isStreaming, isConnected, isClientConnected } = useEEGStreaming();
    const chartRef = useRef<HTMLCanvasElement | null>(null);
    const eegChart = useRef<Chart | null>(null);
    const bandPowerData = useRef<{ labels: string[], Delta: number[], Theta: number[], Alpha: number[], Beta: number[], Gamma: number[] }>({
        labels: [],
        Delta: [],
        Theta: [],
        Alpha: [],
        Beta: [],
        Gamma: []
    });

    // ✅ Listen for incoming EEG data & update the chart
    const updateChart = (processedData: any, timestamp: string) => {
        bandPowerData.current.labels.push(timestamp);

        Object.keys(processedData).forEach((band) => {
            if (!bandPowerData.current[band]) {
                bandPowerData.current[band] = [];
            }
            bandPowerData.current[band].push(processedData[band] ?? 0);
        });

        // ✅ Keep the last 60 data points for real-time effect
        if (bandPowerData.current.labels.length > 60) {
            bandPowerData.current.labels.shift();
            Object.keys(bandPowerData.current).forEach((band) => {
                bandPowerData.current[band].shift();
            });
        }

        eegChart.current?.update();
    };

    useEffect(() => {
        if (!wsRef.current) return;

        const socket = wsRef.current;
        socket.onmessage = (event) => {
            const response = JSON.parse(event.data);

            if (response.type === "eeg_data") {
                updateChart(response.data, new Date().toLocaleTimeString());
            }
        };

        return () => {
            socket.onmessage = null; // Cleanup listener on unmount
        };
    }, [isConnected]);

    // ✅ Initialize Chart.js
    useEffect(() => {
        if (!chartRef.current) return;
        const ctx = chartRef.current.getContext("2d");

        if (eegChart.current) {
            eegChart.current.destroy();
        }

        eegChart.current = new Chart(ctx!, {
            type: "line",
            data: {
                labels: bandPowerData.current.labels,
                datasets: [
                    { label: "Delta (0.5-4 Hz)", data: bandPowerData.current.Delta, borderColor: "#6A0572", fill: false },
                    { label: "Theta (4-8 Hz)", data: bandPowerData.current.Theta, borderColor: "#A5668B", fill: false },
                    { label: "Alpha (8-12 Hz)", data: bandPowerData.current.Alpha, borderColor: "#EEC6CA", fill: false },
                    { label: "Beta (12-30 Hz)", data: bandPowerData.current.Beta, borderColor: "#B3DEC1", fill: false },
                    { label: "Gamma (30-100 Hz)", data: bandPowerData.current.Gamma, borderColor: "#93B5C6", fill: false }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    x: { title: { display: true, text: "Time" } },
                    y: { title: { display: true, text: "Band Power (µV²)" }, min: 30, max: 150 }
                },
                plugins: {
                    zoom: {
                        pan: {
                            enabled: true,
                            mode: "x",
                            modifierKey: "ctrl"
                        },
                        zoom: {
                            enabled: true,
                            mode: "xy",
                            wheel: { enabled: true }
                        }
                    }
                }
            },
            plugins: [zoomPlugin] // 🔥 Enables Zoom & Pan
        });
    }, []);

    // ✅ Reset Zoom Function
    const resetZoom = () => {
        if (eegChart.current) {
            eegChart.current.resetZoom();
        }
    };

    return (
        <section className="text-center py-20 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center bg-gradient-to-b from-indigo-400 to-purple-300">
            <h1 className="text-5xl font-extrabold mb-8 drop-shadow-lg">Muse EEG Real-Time Monitoring</h1>
            <h2 className="text-3xl mb-8 drop-shadow-lg">Connect your device here!</h2>
            <div className="flex gap-6 mt-6">
                <button onClick={connectMuse} className="bg-blue-500 text-white px-6 py-3 rounded-md hover:bg-blue-600 transition">
                    {isClientConnected ? "✅ Muse S Connected" : "Connect to Muse S"}
                </button>
                <button onClick={startStreaming} disabled={isStreaming} className="bg-green-400 text-white px-6 py-3 rounded-md hover:bg-green-600 transition">
                    {isStreaming ? "Streaming.." : "Start Streaming"}
                </button>
                <button onClick={stopStreaming} className="bg-red-400 text-white px-6 py-3 rounded-md hover:bg-red-600 transition">
                    {!isStreaming ? "Stopped.." : "Stop Streaming"}
                </button>
                <button onClick={resetZoom} className="bg-yellow-500 text-white px-6 py-3 rounded-md hover:bg-yellow-600 transition">
                    Reset Zoom
                </button>
            </div>
            <div className="mt-10 w-full max-w-7xl bg-white/80 backdrop-blur-lg shadow-lg p-6 rounded-xl">
                <canvas ref={chartRef} width={400} height={200}></canvas>
            </div>
        </section>
    );
};

export default EEGMonitor;
