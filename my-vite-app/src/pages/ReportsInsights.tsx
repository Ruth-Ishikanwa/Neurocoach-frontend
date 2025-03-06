import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { MuseClient } from 'muse-js';

let eegSubscription;

const EEGMonitor: React.FC = () => {
    const [ws, setWs] = useState<WebSocket | null>(null);
    const [client, setClient] = useState<MuseClient | null>(null);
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
            console.log("📊 Received Data:", response.processed_data);
            updateChart(response.processed_data, response.timestamp);
        };
    };

    const connectMuse = async () => {
        const museClient = new MuseClient();
        setClient(museClient);
        try {
            await museClient.connect();
            await museClient.start();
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
                    { label: 'Delta (0.5-4 Hz)', data: bandPowerData.current.Delta, borderColor: 'blue', fill: false },
                    { label: 'Theta (4-8 Hz)', data: bandPowerData.current.Theta, borderColor: 'purple', fill: false },
                    { label: 'Alpha (8-12 Hz)', data: bandPowerData.current.Alpha, borderColor: 'green', fill: false },
                    { label: 'Beta (12-30 Hz)', data: bandPowerData.current.Beta, borderColor: 'orange', fill: false },
                    { label: 'Gamma (30-100 Hz)', data: bandPowerData.current.Gamma, borderColor: 'red', fill: false }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    x: { title: { display: true, text: 'Time' } },
                    y: { title: { display: true, text: 'Band Power (µV²)' }, min: 30, max: 140 }
                }
            }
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
        } else {
            console.error("❌ WebSocket is not connected.");
        }
    };

    return (
        <div>
            <h1>Muse EEG Real-Time Monitoring</h1>
            <button onClick={connectMuse}>Connect to Headband</button>
            <button onClick={initializeWebSocket} disabled={isConnected}>Connect to WebSocket</button>
            <button onClick={startStreaming} disabled={!isConnected || isStreaming}>Start Streaming</button>
            <button onClick={stopStreaming} disabled={!isStreaming}>Stop Streaming</button>
            <div>
                Connection Status: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
            </div>
            <canvas ref={chartRef} width={400} height={200}></canvas>
        </div>
    );
};

export default EEGMonitor;

