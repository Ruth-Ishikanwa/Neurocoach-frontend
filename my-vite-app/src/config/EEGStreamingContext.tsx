import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { MuseClient, EEGReading } from "muse-js";

const WS_URL = "ws://localhost:8000/ws";

// Map muse-js electrode index → your channel slot (0..4)
// muse-js uses: TP9=0, AF7=1, AF8=2, TP10=3, A2=4
const ELECTRODE_TO_SLOT: Record<number, number> = {
    0: 0, // TP9  -> channel1
    1: 1, // AF7  -> channel2
    2: 2, // AF8  -> channel3
    3: 3, // TP10 -> channel4
    4: 4, // A2   -> channel5
};

interface EEGStreamingContextType {
    connectMuse: () => Promise<void>;
    startStreaming: () => void;
    stopStreaming: () => void;
    wsRef: React.MutableRefObject<WebSocket | null>;
    isStreaming: boolean;
    isConnected: boolean;        // WS connected
    isClientConnected: boolean;  // Muse started
    aiResponse: string | null;
}

const EEGStreamingContext = createContext<EEGStreamingContextType | null>(null);

export const EEGStreamingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [client, setClient] = useState<MuseClient | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [isClientConnected, setIsClientConnected] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [aiResponse, setAiResponse] = useState<string | null>(null);

    const wsRef = useRef<WebSocket | null>(null);

    // subscriptions & timers
    const eegSubscriptionRef = useRef<any>(null);
    const sendTimerRef = useRef<number | null>(null);
    const sessionActiveRef = useRef<boolean>(false);

    // latest per-channel snapshot (updated by eegReadings)
    const latestChannelsRef = useRef<number[]>([0, 0, 0, 0, 0]);
    const haveAnySampleRef = useRef<boolean>(false);

    // ── WebSocket init + reconnect
    useEffect(() => {
        let reconnectTimer: number | null = null;

        const initializeWebSocket = () => {
            if (wsRef.current) return;

            const socket = new WebSocket(WS_URL);

            socket.onopen = () => {
                console.log("✅ WebSocket connected");
                wsRef.current = socket;
                setIsConnected(true);
            };

            socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === "coach_message") {
                        const text = typeof data.text === "string" ? data.text : "";
                        console.log("📥 coach(coach_message):", text);
                        setAiResponse(text);
                    } else if (data.type === "ping") {
                        wsRef.current?.send(JSON.stringify({ type: "pong", ts: Date.now() }));
                    }
                } catch (error) {
                    console.error("❌ WS message parse error:", error);
                }
            };

            socket.onclose = () => {
                console.warn("⚠️ WebSocket disconnected. Reconnecting...");
                wsRef.current = null;
                setIsConnected(false);
                if (!reconnectTimer) {
                    reconnectTimer = window.setTimeout(initializeWebSocket, 2000);
                }
            };

            socket.onerror = (error) => {
                console.warn("⚠️ WebSocket error:", error);
            };
        };

        initializeWebSocket();
        return () => {
            if (reconnectTimer) clearTimeout(reconnectTimer);
            try { wsRef.current?.close(); } catch {}
            wsRef.current = null;
        };
    }, []);

    // ── Muse connection
    const connectMuse = async () => {
        // MUST be triggered from a user-gesture handler (click) due to Web Bluetooth
        const museClient = new MuseClient();
        setClient(museClient);
        try {
            await museClient.connect(); // shows browser Bluetooth picker
            await museClient.start();   // start streaming
            setIsClientConnected(true);
            console.log("✅ Connected & started Muse headband");
        } catch (error) {
            console.error("❌ Error connecting to Muse:", error);
            setIsClientConnected(false);
        }
    };

    // ── Timer-based sender with backpressure checks
    const startStreaming = () => {
        if (!client) {
            console.warn("⚠️ Muse client not created. Call connectMuse() first.");
            return;
        }
        if (!isClientConnected) {
            console.warn("⚠️ Muse not started yet. Await connectMuse() success.");
            return;
        }
        if (isStreaming) {
            console.warn("⚠️ Already streaming.");
            return;
        }

        // Tell backend to start a coaching session
        try {
            if (wsRef.current?.readyState === WebSocket.OPEN && !sessionActiveRef.current) {
                wsRef.current.send(JSON.stringify({ type: "sessionStart" }));
                sessionActiveRef.current = true;
            }
        } catch {}

        // Subscribe: update per-electrode latest sample continuously
        eegSubscriptionRef.current = client.eegReadings.subscribe((reading: EEGReading) => {
            const slot = ELECTRODE_TO_SLOT[reading.electrode];
            if (slot === undefined) return;
            // take the last sample from this burst
            const last = reading.samples?.[reading.samples.length - 1];
            if (typeof last === "number" && isFinite(last)) {
                latestChannelsRef.current[slot] = last;
                haveAnySampleRef.current = true;
            }
        });

        const INTERVAL_MS = 120; // ~8 Hz

        const tick = () => {
            // @ts-ignore
            sendTimerRef.current = window.setTimeout(tick, INTERVAL_MS);
            const ws = wsRef.current;
            if (!ws || ws.readyState !== WebSocket.OPEN) return;

            // Nothing read from the device yet
            if (!haveAnySampleRef.current) return;

            // backpressure guard
            if (ws.bufferedAmount > 256 * 1024) return;

            const snapshot = latestChannelsRef.current.slice(0, 5);
            const payload = {
                type: "eeg_sample",
                timestamp: new Date().toISOString(),
                channel1: snapshot[0],
                channel2: snapshot[1],
                channel3: snapshot[2],
                channel4: snapshot[3],
                channel5: snapshot[4],
            };

            try {
                ws.send(JSON.stringify(payload));
            } catch (e) {
                console.warn("⚠️ WS send failed:", e);
            }
        };
        tick();

        setIsStreaming(true);
        console.log("✅ EEG Streaming started (timer-based)");
    };

    const stopStreaming = () => {
        if (eegSubscriptionRef.current) {
            try { eegSubscriptionRef.current.unsubscribe?.(); } catch {}
            eegSubscriptionRef.current = null;
        }
        if (sendTimerRef.current) {
            clearTimeout(sendTimerRef.current);
            sendTimerRef.current = null;
        }

        // Tell backend to stop the coaching session
        try {
            if (wsRef.current?.readyState === WebSocket.OPEN && sessionActiveRef.current) {
                wsRef.current.send(JSON.stringify({ type: "sessionEnd" }));
                sessionActiveRef.current = false;
            }
        } catch {}

        setIsStreaming(false);
        console.log("🛑 EEG Streaming stopped");
    };

    return (
        <EEGStreamingContext.Provider
            value={{
                connectMuse,
                startStreaming,
                stopStreaming,
                wsRef,
                isStreaming,
                isConnected,
                isClientConnected,
                aiResponse,
            }}
        >
            {children}
        </EEGStreamingContext.Provider>
    );
};

export const useEEGStreaming = () => {
    const ctx = useContext(EEGStreamingContext);
    if (!ctx) throw new Error("useEEGStreaming must be used within an EEGStreamingProvider");
    return ctx;
};
