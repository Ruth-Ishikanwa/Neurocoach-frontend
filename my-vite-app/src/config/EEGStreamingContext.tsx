import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { MuseClient } from "muse-js";

const WS_URL = "ws://localhost:8000/ws"; // Updated to FastAPI WebSocket URL

interface EEGStreamingContextType {
    connectMuse: () => Promise<void>;
    startStreaming: () => void;
    stopStreaming: () => void;
    wsRef: React.MutableRefObject<WebSocket | null>;  // ✅ Added wsRef to context
    isStreaming: boolean;
    isConnected: boolean;
    isClientConnected: boolean;
    aiResponse: string | null;  // ✅ AI Meditation Guidance Storage
}

const EEGStreamingContext = createContext<EEGStreamingContextType | null>(null);

export const EEGStreamingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [client, setClient] = useState<MuseClient | null>(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const [isClientConnected, setIsClientConnected] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const [aiResponse, setAiResponse] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);
    const eegSubscriptionRef = useRef<any>(null); // ✅ Store subscription globally

    // ✅ Ensure WebSocket stays connected
    useEffect(() => {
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
                    if (data.type === "ai_response") {
                        console.log("🧘 AI Guidance:", data.data);
                        setAiResponse(data.data); // ✅ Store AI response
                    }
                    if (data.type === "eeg_data") {
                        console.log("📡 Processed EEG Data:", data.data);
                    }
                } catch (error) {
                    console.error("❌ Error processing WebSocket message:", error);
                }
            };

            socket.onclose = () => {
                console.warn("⚠️ WebSocket disconnected. Reconnecting...");
                wsRef.current = null;
                setIsConnected(false);
                setTimeout(initializeWebSocket, 2000); // Auto-reconnect
            };

            socket.onerror = (error) => {
                console.warn("⚠️ WebSocket error:", error);
            };
        };

        initializeWebSocket();
        return () => wsRef.current?.close(); // Cleanup
    }, []);

    // ✅ Connect to Muse S headband
    const connectMuse = async () => {
        const museClient = new MuseClient();
        setClient(museClient);
        try {
            await museClient.connect();
            await museClient.start();
            setIsClientConnected(true);
            console.log("✅ Connected to Muse headband");
        } catch (error) {
            console.error("❌ Error connecting to Muse:", error);
        }
    };

    // ✅ Start streaming EEG data
    const startStreaming = () => {
        if (!client || isStreaming) {
            console.warn("⚠️ Muse client not connected or already streaming.");
            return;
        }

        let count = 0;
        const N = 50;

        eegSubscriptionRef.current = client.eegReadings.subscribe((reading) => {
            if (count % N === 0) {
                const eegData = {
                    timestamp: new Date().toISOString(),
                    channel1: reading.samples[0] || 0,
                    channel2: reading.samples[1] || 0,
                    channel3: reading.samples[2] || 0,
                    channel4: reading.samples[3] || 0,
                    channel5: reading.samples[4] || 0,
                };

                if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
                    wsRef.current.send(JSON.stringify(eegData));
                }
            }
            count++;
        });

        setIsStreaming(true);
        console.log("✅ EEG Streaming started");
    };

    // ✅ Stop streaming EEG data
    const stopStreaming = () => {
        if (eegSubscriptionRef.current) {
            try {
                eegSubscriptionRef.current.unsubscribe(); // ✅ Properly unsubscribe
                eegSubscriptionRef.current = null; // ✅ Reset reference
                console.log("🛑 Stopped EEG readings from Muse headband.");
            } catch (error) {
                console.error("❌ Error stopping EEG streaming:", error);
            }
        } else {
            console.warn("⚠️ No active EEG subscription to stop.");
        }

        setIsStreaming(false);
    };

    return (
        <EEGStreamingContext.Provider value={{
            connectMuse,
            startStreaming,
            stopStreaming,
            wsRef,
            isStreaming,
            isConnected,
            isClientConnected,
            aiResponse
        }}>
            {children}
        </EEGStreamingContext.Provider>
    );
};

// Custom hook to use EEG streaming context
export const useEEGStreaming = () => {
    const context = useContext(EEGStreamingContext);
    if (!context) {
        throw new Error("useEEGStreaming must be used within an EEGStreamingProvider");
    }
    return context;
};
