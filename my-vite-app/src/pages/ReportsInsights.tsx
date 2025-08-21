import React, { useRef, useEffect } from "react";
import Chart from "chart.js/auto";
import zoomPlugin from "chartjs-plugin-zoom";
import { useEEGStreaming } from "@/config/EEGStreamingContext.tsx";

// Register the zoom plugin once for this bundle.
// If you already register it globally elsewhere, you can delete this line.
Chart.register(zoomPlugin);

type Bands = {
    delta?: number; theta?: number; alpha?: number; beta?: number; gamma?: number;
    Delta?: number; Theta?: number; Alpha?: number; Beta?: number; Gamma?: number;
};

function toNumber(x: any): number | null {
    const v = typeof x === "string" ? parseFloat(x) : x;
    return Number.isFinite(v) ? (v as number) : null;
}

function pickBands(msg: any): { delta?: number; theta?: number; alpha?: number; beta?: number; gamma?: number } | null {
    const src: Bands = msg?.bands ?? msg?.data?.bands ?? msg?.data ?? null;
    if (!src) return null;

    const delta = toNumber(src.delta ?? src.Delta);
    const theta = toNumber(src.theta ?? src.Theta);
    const alpha = toNumber(src.alpha ?? src.Alpha);
    const beta  = toNumber(src.beta  ?? src.Beta);
    const gamma = toNumber(src.gamma ?? src.Gamma);

    if ([delta, theta, alpha, beta, gamma].every(v => v === null)) return null;

    return {
        delta: delta ?? undefined,
        theta: theta ?? undefined,
        alpha: alpha ?? undefined,
        beta:  beta  ?? undefined,
        gamma: gamma ?? undefined,
    };
}

const EEGMonitor: React.FC = () => {
    const { connectMuse, startStreaming, stopStreaming, wsRef, isStreaming, isConnected, isClientConnected } = useEEGStreaming();
    const chartRef = useRef<HTMLCanvasElement | null>(null);
    const eegChart = useRef<Chart | null>(null);
    const seenPackets = useRef(0);

    const bandPowerData = useRef<{
        labels: string[];
        Delta: (number | null)[];
        Theta: (number | null)[];
        Alpha: (number | null)[];
        Beta:  (number | null)[];
        Gamma: (number | null)[];
    }>({
        labels: [],
        Delta: [],
        Theta: [],
        Alpha: [],
        Beta: [],
        Gamma: [],
    });

    const updateChart = (
        bands: { delta?: number; theta?: number; alpha?: number; beta?: number; gamma?: number },
        ts: number | string
    ) => {
        // Only append if at least one value exists (zero is a valid value)
        const anyValue =
            bands.delta !== undefined ||
            bands.theta !== undefined ||
            bands.alpha !== undefined ||
            bands.beta  !== undefined ||
            bands.gamma !== undefined;

        if (!anyValue) return;

        const label = typeof ts === "number" ? new Date(ts * 1000).toLocaleTimeString() : ts;

        bandPowerData.current.labels.push(label);
        bandPowerData.current.Delta.push(bands.delta ?? null);
        bandPowerData.current.Theta.push(bands.theta ?? null);
        bandPowerData.current.Alpha.push(bands.alpha ?? null);
        bandPowerData.current.Beta.push (bands.beta  ?? null);
        bandPowerData.current.Gamma.push(bands.gamma ?? null);

        const MAX = 120; // keep ~2 minutes at ~1 Hz (adjust to taste)
        if (bandPowerData.current.labels.length > MAX) {
            bandPowerData.current.labels.shift();
            ["Delta", "Theta", "Alpha", "Beta", "Gamma"].forEach((k) => {
                // @ts-ignore
                bandPowerData.current[k].shift();
            });
        }

        // Dynamic y-range
        const allVals = ["Delta","Theta","Alpha","Beta","Gamma"]
            // @ts-ignore
            .flatMap(k => bandPowerData.current[k])
            .filter((v: number | null) => v !== null) as number[];

        if (allVals.length >= 2 && eegChart.current) {
            const min = Math.min(...allVals);
            const max = Math.max(...allVals);
            const pad = (max - min) * 0.1 || 1;
            // @ts-ignore
            eegChart.current.options.scales.y.suggestedMin = min - pad;
            // @ts-ignore
            eegChart.current.options.scales.y.suggestedMax = max + pad;
        }

        eegChart.current?.update();
    };

    // WS listener
    useEffect(() => {
        if (!wsRef.current) return;
        const socket = wsRef.current;

        socket.onmessage = (event) => {
            const msg = JSON.parse(event.data);

            // Log the first few packets to verify shape
            if (seenPackets.current < 10) {
                // console.debug("[EEG ws] msg", msg);
                seenPackets.current += 1;
            }

            // Only plot EEG payloads
            if (msg.type !== "eeg_processed" && msg.type !== "eeg_data" && msg.type !== "band_power") return;

            const bands = pickBands(msg);
            if (!bands) return;

            const ts = msg.timestamp ?? Date.now() / 1000;
            updateChart(bands, ts);
        };

        return () => { socket.onmessage = null; };
    }, [isConnected, wsRef]);

    // Init chart
    useEffect(() => {
        if (!chartRef.current) return;
        const ctx = chartRef.current.getContext("2d");
        if (!ctx) return;

        eegChart.current?.destroy();

        eegChart.current = new Chart(ctx, {
            type: "line",
            data: {
                labels: bandPowerData.current.labels,
                datasets: [
                    { label: "Delta (0.5–4 Hz)",   data: bandPowerData.current.Delta, borderColor: "#6A0572", fill: false },
                    { label: "Theta (4–8 Hz)",     data: bandPowerData.current.Theta, borderColor: "#A5668B", fill: false },
                    { label: "Alpha (8–12 Hz)",    data: bandPowerData.current.Alpha, borderColor: "#EEC6CA", fill: false },
                    { label: "Beta (12–30 Hz)",    data: bandPowerData.current.Beta,  borderColor: "#B3DEC1", fill: false },
                    { label: "Gamma (30–100 Hz)",  data: bandPowerData.current.Gamma, borderColor: "#93B5C6", fill: false },
                ],
            },
            options: {
                responsive: true,
                animation: false,
                // IMPORTANT: let Chart.js parse arrays by index; do NOT disable parsing here
                normalized: true,
                scales: {
                    x: { title: { display: true, text: "Time" } },
                    y: { title: { display: true, text: "Band Power" } },
                },
                plugins: {
                    zoom: {
                        pan:  { enabled: true, mode: "x", modifierKey: "ctrl" },
                        zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: "xy" },
                    },
                    legend: { display: true },
                },
            },
        });
    }, []);

    const resetZoom = () => eegChart.current?.resetZoom();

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
                <canvas ref={chartRef} width={400} height={200} />
            </div>
        </section>
    );
};

export default EEGMonitor;
