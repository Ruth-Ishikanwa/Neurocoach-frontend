import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import zoomPlugin from 'chartjs-plugin-zoom';
import { MuseClient } from 'muse-js';

let eegSubscription;

const EEGMonitor: React.FC = () => {
    const [ws, setWs] = useState<WebSocket | null>(null);
    const [client, setClient] = useState<MuseClient | null>(null);
    const [isClient, setIsClient] = useState<boolean>(false);
    const [isConnected, setIsConnected] = useState<boolean>(false);
    const [isStreaming, setIsStreaming] = useState<boolean>(false);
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

    useEffect(() => {
        initializeChart();
        return () => {
            if (ws) ws.close();
        };
    }, []);

    const initializeWebSocket = () => {
        const socket = new WebSocket('ws://localhost:5000');
        setWs(socket);

        socket.onopen = () => {
            console.log('✅ WebSocket connected');
            setIsConnected(true);
        };

        socket.onclose = () => {
            console.warn('❌ WebSocket disconnected');
            setIsConnected(false);
            setWs(null);
        };

        socket.onmessage = (event) => {
            const response = JSON.parse(event.data);
            if (!response || !response.processed_data) {
                console.warn("⚠️ Invalid EEG data received.");
                return;
            }
            updateChart(response.processed_data, response.timestamp);
        };
    };

    const connectMuse = async () => {
        const museClient = new MuseClient();
        setClient(museClient);
        try {
            await museClient.connect();
            await museClient.start();
            setIsClient(true);
            console.log("✅ Connected to Muse headband");
        } catch (error) {
            console.error("❌ Error connecting to Muse:", error);
        }
    };

    const startStreaming = () => {
        if (!client) {
            console.error("❌ Muse client not connected.");
            return;
        }
        initializeWebSocket();

        let count = 0;
        const N = 50;

        eegSubscription = client.eegReadings.subscribe(reading => {
            if (count % N === 0) {
                const eegData = {
                    timestamp: new Date().toISOString(),
                    channel1: reading.samples[0] || 0,
                    channel2: reading.samples[1] || 0,
                    channel3: reading.samples[2] || 0,
                    channel4: reading.samples[3] || 0,
                    channel5: reading.samples[4] || 0,
                };
                sendEegDataToServer(eegData);
            }
            count++;
        });

        setIsStreaming(true);
    };

    const stopStreaming = () => {
        if (client) {
            eegSubscription.unsubscribe();
            console.log("🛑 Stopped EEG readings from Muse headband.");
        }
        setIsStreaming(false);
    };

    const initializeChart = () => {
        if (!chartRef.current) return;
        const ctx = chartRef.current.getContext('2d');

        if (eegChart.current) {
            eegChart.current.destroy();
        }

        eegChart.current = new Chart(ctx!, {
            type: 'line',
            data: {
                labels: bandPowerData.current.labels,
                datasets: [
                    { label: 'Delta (0.5-4 Hz)', data: bandPowerData.current.Delta, borderColor: '#6A0572', fill: false },
                    { label: 'Theta (4-8 Hz)', data: bandPowerData.current.Theta, borderColor: '#A5668B', fill: false },
                    { label: 'Alpha (8-12 Hz)', data: bandPowerData.current.Alpha, borderColor: '#EEC6CA', fill: false },
                    { label: 'Beta (12-30 Hz)', data: bandPowerData.current.Beta, borderColor: '#B3DEC1', fill: false },
                    { label: 'Gamma (30-100 Hz)', data: bandPowerData.current.Gamma, borderColor: '#93B5C6', fill: false }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    x: { title: { display: true, text: 'Time' } },
                    y: { title: { display: true, text: 'Band Power (µV²)' }, min: 30, max: 150 }
                },
                plugins: {
                    zoom: {
                        pan: {
                            enabled: true,
                            mode: 'x',
                            modifierKey: 'ctrl'
                        },
                        zoom: {
                            enabled: true,
                            mode: 'xy',
                            wheel: { enabled: true }
                        }
                    }
                }
            },
            plugins: [zoomPlugin] // 🔥 Enables Zoom & Pan
        });
    };

    const updateChart = (processedData: any, timestamp: string) => {
        bandPowerData.current.labels.push(timestamp);

        Object.keys(processedData).forEach((band) => {
            if (!bandPowerData.current[band]) {
                bandPowerData.current[band] = [];
            }
            bandPowerData.current[band].push(processedData[band] ?? 0);
        });

        if (bandPowerData.current.labels.length > 60) {
            bandPowerData.current.labels.shift();
            Object.keys(bandPowerData.current).forEach((band) => {
                bandPowerData.current[band].shift();
            });
        }

        eegChart.current?.update();
    };

    const sendEegDataToServer = (eegData: any) => {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(eegData));
        }
    };

    const resetZoom = () => {
        if (eegChart.current) {
            eegChart.current.resetZoom();
        }
    };

    return (
        <section className="text-center py-20 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center bg-gradient-to-b from-indigo-500 to-purple-400">
            <h1 className="text-5xl font-extrabold mb-8 drop-shadow-lg">Muse EEG Real-Time Monitoring</h1>
            <div className="flex gap-6 mt-6">
                <button onClick={connectMuse} className="bg-blue-500 text-white px-6 py-3 rounded-md hover:bg-blue-600 transition">
                    {isClient ? "✅ Muse S Connected" : "Connect to Muse S"}
                </button>
                <button onClick={initializeWebSocket} className="bg-blue-500 text-white px-6 py-3 rounded-md hover:bg-blue-600 transition">
                    {isConnected ? "✅ Connected" : "Connect to Websocket"}
                </button>
                <button onClick={startStreaming} disabled={!isConnected || isStreaming} className="bg-green-500 text-white px-6 py-3 rounded-md hover:bg-green-600 transition">
                    Start Streaming
                </button>
                <button onClick={stopStreaming} disabled={!isStreaming} className="bg-red-500 text-white px-6 py-3 rounded-md hover:bg-red-600 transition">
                    Stop Streaming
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
