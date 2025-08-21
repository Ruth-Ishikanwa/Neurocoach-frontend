// src/pages/MeditationProgress.tsx
import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEEGStreaming } from "@/config/EEGStreamingContext.tsx";

const BACKGROUND_MUSIC_URL = "/assets/music/meditation_loop.mp3";
const SESSION_DURATION = 125; // seconds
const USE_TTS = true;

const defaultAnimation = { hidden: { opacity: 0 }, visible: { opacity: 1 } };

interface AnimatedTextProps {
    text: string;
    el?: React.ElementType;
    className?: string;
}
const AnimatedText = ({ text, el: Wrapper = "p", className }: AnimatedTextProps) => (
    <Wrapper className={className}>
        <span className="sr-only">{text}</span>
        <motion.span
            variants={{ visible: { transition: { staggerChildren: 0.06 } }, hidden: {} }}
            initial="hidden"
            animate="visible"
            aria-hidden
        >
            {text.split("").map((c, i) => (
                <motion.span key={`${c}-${i}`} variants={defaultAnimation} className="inline-block">
                    {c === " " ? "\u00A0" : c}
                </motion.span>
            ))}
        </motion.span>
    </Wrapper>
);

const splitIntoPhrases = (s: string): string[] =>
    s
        .split(/[.,;?!]\s+/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => (/[.,;?!]$/.test(p) ? p : `${p}.`));

const fetchTTS = async (text: string): Promise<string | null> => {
    try {
        const r = await fetch("http://localhost:5001/synthesize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
        });
        const j = await r.json();
        return j?.audio ?? null;
    } catch (e) {
        console.warn("🔴 [TTS] fetch error:", e);
        return null;
    }
};

const MeditationProgress: React.FC = () => {
    const { wsRef, stopStreaming, isConnected } = useEEGStreaming();
    const navigate = useNavigate();

    // end-of-session coordination
    const [endedLocally, setEndedLocally] = useState(false);

    // progress
    const [progress, setProgress] = useState(0);

    // display state
    const [currentGuidance, setCurrentGuidance] = useState("Breathe deeply and relax...");
    const [animateText, setAnimateText] = useState(true);

    // audio state
    const [isMuted, setIsMuted] = useState(false);
    const [isMusicMuted, setIsMusicMuted] = useState(false);
    const [audioSrc, setAudioSrc] = useState<string | null>(null);

    // phrase queue
    const [guidancePhrases, setGuidancePhrases] = useState<string[]>([]);
    const [phrasesAudio, setPhrasesAudio] = useState<(string | null)[]>([]);
    const [phraseIndex, setPhraseIndex] = useState(0);

    // refs
    const audioRef = useRef<HTMLAudioElement>(null);
    const musicRef = useRef<HTMLAudioElement>(null);
    const audioPlayingRef = useRef(false);
    const pendingGuidanceRef = useRef<Array<{ phrases: string[]; audioSrcs: (string | null)[] }>>([]);
    const isDisplayingRef = useRef(false);
    const timerCompletedRef = useRef(false);
    const guidanceCompletedRef = useRef(false);
    const hasReceivedGuidanceRef = useRef(false);

    // simple de-dupe
    const lastCoachRef = useRef<{ text: string; ts: number }>({ text: "", ts: 0 });

    // ---- Direct WS listener (with logs)
    useEffect(() => {
        const ws = wsRef?.current;
        if (!ws) return;

        const onMsg = async (evt: MessageEvent) => {
            try {
                const data = JSON.parse(evt.data);

                if (data?.type === "coach_message" && typeof data.text === "string") {
                    const text = data.text.trim();
                    const now = Date.now();

                    console.log("🛰️ [WS] coach_message →", text);

                    // de-dupe within 2s
                    if (text === lastCoachRef.current.text && now - lastCoachRef.current.ts < 2000) {
                        console.debug("↩️ [WS] duplicate coach_message ignored");
                        return;
                    }
                    lastCoachRef.current = { text, ts: now };

                    queueLine(text);
                }
            } catch {
                /* non-JSON frames ignored */
            }
        };

        ws.addEventListener("message", onMsg);
        return () => ws.removeEventListener("message", onMsg);
    }, [wsRef, isConnected]);

    // ---- Queue helper (logs and first-phrase-priority TTS)
    const queueLine = (line: string) => {
        console.log("🧵 [GUIDANCE] queue line:", line);
        hasReceivedGuidanceRef.current = true;
        guidanceCompletedRef.current = false;

        const phrases = splitIntoPhrases(line);
        pendingGuidanceRef.current.push({ phrases, audioSrcs: Array(phrases.length).fill(null) });

        if (!isDisplayingRef.current && guidancePhrases.length === 0) {
            processNextGuidance();
        }

        if (!USE_TTS) return;

        (async () => {
            const first = phrases[0];
            console.debug("🎯 [TTS] fetching first phrase:", first);
            const firstAudio = await fetchTTS(first);
            if (firstAudio) console.debug("✅ [TTS] first phrase ready");

            setPhrasesAudio((old) => {
                if (guidancePhrases.join("|") === phrases.join("|")) {
                    const injected = [...(old.length ? old : Array(phrases.length).fill(null))];
                    injected[0] = firstAudio;
                    return injected;
                }
                for (const item of pendingGuidanceRef.current) {
                    if (item.phrases.join("|") === phrases.join("|")) {
                        item.audioSrcs[0] = firstAudio;
                        break;
                    }
                }
                return old;
            });

            // Fetch rest in background
            const rest = await Promise.all(
                phrases.slice(1).map((p) => fetchTTS(p).catch(() => null))
            );
            setPhrasesAudio((old) => {
                if (guidancePhrases.join("|") === phrases.join("|")) {
                    const merged = [...(old.length ? old : Array(phrases.length).fill(null))];
                    for (let i = 1; i < phrases.length; i++) merged[i] = rest[i - 1];
                    return merged;
                }
                for (const item of pendingGuidanceRef.current) {
                    if (item.phrases.join("|") === phrases.join("|")) {
                        for (let i = 1; i < phrases.length; i++) item.audioSrcs[i] = rest[i - 1];
                        break;
                    }
                }
                return old;
            });
        })();
    };

    // ---- Session timer
    useEffect(() => {
        const id = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(id);
                    timerCompletedRef.current = true;
                    setEndedLocally(true);
                    return 100;
                }
                return prev + 100 / SESSION_DURATION;
            });
        }, 1000);
        return () => clearInterval(id);
    }, []);

    // ---- End session after render
    useEffect(() => {
        if (!endedLocally) return;

        try {
            const ws = wsRef.current;
            if (ws?.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: "sessionEnd" }));
            }
        } catch {}

        try {
            stopStreaming?.();
        } catch {}

        if (guidanceCompletedRef.current || !hasReceivedGuidanceRef.current) {
            setTimeout(() => navigate("/meditation/summary"), 1200);
        }
    }, [endedLocally, wsRef, stopStreaming, navigate]);

    // ---- Background music
    useEffect(() => {
        if (musicRef.current) {
            musicRef.current.volume = 0.2;
            musicRef.current.loop = true;
            musicRef.current.play().catch(() => {});
        }
    }, []);
    const fadeOutMusic = () => {
        if (!musicRef.current) return;
        const id = setInterval(() => {
            if (!musicRef.current) return clearInterval(id);
            const next = Math.max(0, (musicRef.current.volume ?? 0) - 0.05);
            musicRef.current.volume = next;
            if (next <= 0.001) {
                musicRef.current.pause();
                clearInterval(id);
            }
        }, 300);
    };

    // ---- Process next queued guidance
    const processNextGuidance = () => {
        if (pendingGuidanceRef.current.length === 0) {
            isDisplayingRef.current = false;
            guidanceCompletedRef.current = true;
            fadeOutMusic();
            if (timerCompletedRef.current) setTimeout(() => navigate("/meditation/summary"), 1200);
            return;
        }

        isDisplayingRef.current = true;
        const next = pendingGuidanceRef.current.shift()!;
        console.log("📦 [GUIDANCE] processing batch:", next.phrases);
        setGuidancePhrases(next.phrases);
        setPhrasesAudio(next.audioSrcs);
        setPhraseIndex(0);

        setAnimateText(false);
        setTimeout(() => {
            setCurrentGuidance(next.phrases[0]);
            setAudioSrc(next.audioSrcs[0]); // may be null initially
            setAnimateText(true);

            if (audioRef.current && !isMuted && next.audioSrcs[0]) {
                console.log("▶️ [AUDIO] play first phrase");
                audioRef.current.muted = false;
                audioRef.current.play().catch((e) => console.warn("Audio play error:", e));
                audioPlayingRef.current = true;
            } else {
                audioPlayingRef.current = false;
            }
        }, 60);
    };

    // ---- When audio src changes, prep element
    useEffect(() => {
        if (audioRef.current && audioSrc) {
            audioRef.current.pause();
            audioRef.current.load();
            audioRef.current.muted = isMuted;
            audioPlayingRef.current = false;
            if (animateText && !isMuted) {
                console.log("▶️ [AUDIO] play on src change");
                audioRef.current.play().catch((e) => console.warn("Audio play error:", e));
                audioPlayingRef.current = true;
            }
        }
    }, [audioSrc, isMuted, animateText]);

    // ---- Auto-play guard
    useEffect(() => {
        if (animateText && audioRef.current && !audioPlayingRef.current && !isMuted && audioSrc) {
            console.log("▶️ [AUDIO] auto-play guard");
            audioRef.current.play().catch((e) => console.warn("Audio play error:", e));
            audioPlayingRef.current = true;
        }
    }, [animateText, phraseIndex, isMuted, audioSrc]);

    // ---- Keep mute state synced
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = isMuted;
            if (!isMuted && animateText && !audioPlayingRef.current && audioSrc) {
                console.log("▶️ [AUDIO] play after unmute");
                audioRef.current.play().catch((e) => console.warn("Audio play error:", e));
                audioPlayingRef.current = true;
            }
        }
    }, [isMuted, animateText, audioSrc]);

    // ---- Phrase carousel
    useEffect(() => {
        if (guidancePhrases.length === 0) return;
        const id = setTimeout(() => {
            setAnimateText(false);
            setTimeout(() => {
                setPhraseIndex((prev) => {
                    const nextIdx = prev + 1;
                    if (nextIdx >= guidancePhrases.length) {
                        console.log("🏁 [GUIDANCE] batch finished");
                        isDisplayingRef.current = false;
                        if (pendingGuidanceRef.current.length > 0) {
                            processNextGuidance();
                        } else {
                            guidanceCompletedRef.current = true;
                            fadeOutMusic();
                            if (timerCompletedRef.current) setTimeout(() => navigate("/meditation/summary"), 1200);
                        }
                        return prev;
                    }
                    console.log(`➡️ [GUIDANCE] next phrase ${nextIdx + 1}/${guidancePhrases.length}`);
                    setCurrentGuidance(guidancePhrases[nextIdx]);
                    setAudioSrc(phrasesAudio[nextIdx]); // may be null; OK
                    return nextIdx;
                });
                setAnimateText(true);
            }, 280);
        }, 7000);
        return () => clearTimeout(id);
    }, [phraseIndex, guidancePhrases, phrasesAudio, navigate]);

    // ---- Events
    const handleAudioEnd = () => {
        console.log("⏹️ [AUDIO] ended");
        audioPlayingRef.current = false;
    };

    // ---- Controls
    const toggleMute = () => {
        setIsMuted((m) => {
            const n = !m;
            if (audioRef.current) audioRef.current.muted = n;
            console.log(n ? "🔇 [AUDIO] voice muted" : "🔊 [AUDIO] voice unmuted");
            return n;
        });
    };
    const toggleMusicMute = () => {
        setIsMusicMuted((m) => {
            const n = !m;
            if (musicRef.current) musicRef.current.muted = n;
            console.log(n ? "🔕 [MUSIC] muted" : "🎵 [MUSIC] unmuted");
            return n;
        });
    };

    return (
        <section className="relative w-full min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-400 via-purple-300 to-pink-300 text-white">
            <motion.div
                className="text-center max-w-xl px-10 py-12 bg-white/20 backdrop-blur-lg rounded-3xl shadow-xl border border-white/20"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
            >
                <motion.h1
                    className="text-4xl font-extrabold drop-shadow-lg"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 1 }}
                >
                    🧘 Meditation In Progress
                </motion.h1>

                <p className="mt-4 text-lg text-gray-200 drop-shadow">
                    {progress < 100 ? "Relax, breathe, and focus..." : (
                        <>
                            <strong>Time complete.</strong>{" "}
                            {!guidanceCompletedRef.current && "Finishing final guidance..."}
                        </>
                    )}
                </p>

                {/* Progress */}
                <div className="w-full bg-white/30 rounded-full h-4 mt-6 overflow-hidden">
                    <motion.div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${progress}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1 }}
                    />
                </div>

                {/* Guidance text */}
                <motion.div
                    className="mt-10 text-xl text-gray-100 italic bg-gray-800/20 p-8 rounded-xl shadow-md min-h-[180px] flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                >
                    <div className="w-full flex items-center justify-center">
                        {animateText && <AnimatedText text={currentGuidance} className="text-center leading-relaxed" />}
                    </div>
                </motion.div>

                {/* Hidden voice audio */}
                <audio ref={audioRef} onEnded={handleAudioEnd} style={{ display: "none" }}>
                    {audioSrc ? <source src={audioSrc} type="audio/mpeg" /> : null}
                </audio>

                {/* Background music */}
                <audio ref={musicRef} src={BACKGROUND_MUSIC_URL} autoPlay loop muted={isMusicMuted} />

                {/* Controls */}
                <div className="flex justify-center items-center mt-6 space-x-4">
                    <button
                        onClick={toggleMute}
                        className="p-2 px-4 bg-white/30 hover:bg-white/40 rounded-full transition-colors duration-300"
                    >
                        {isMuted ? "🔇 Unmute Voice" : "🔊 Mute Voice"}
                    </button>
                    <button
                        onClick={toggleMusicMute}
                        className="p-2 px-4 bg-white/30 hover:bg-white/40 rounded-full transition-colors duration-300"
                    >
                        {isMusicMuted ? "🔕 Unmute Music" : "🎵 Mute Music"}
                    </button>
                </div>

                {progress >= 100 && guidanceCompletedRef.current && (
                    <motion.p
                        className="mt-4 text-lg bg-purple-400/50 rounded-full font-semibold p-2 px-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1 }}
                    >
                        🎉 Meditation complete! Redirecting...
                    </motion.p>
                )}
            </motion.div>
        </section>
    );
};

export default MeditationProgress;
