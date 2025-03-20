import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEEGStreaming } from "@/config/EEGStreamingContext.tsx";
const BACKGROUND_MUSIC_URL = "/assets/music/meditation_loop.mp3"; // Place file inside public/assets/music/

// Animation variants for text
const defaultAnimation = {
    hidden: {
        opacity: 0,
    },
    visible: {
        opacity: 1,
    },
}

// Function to fetch synthesized speech from the backend with speed control
const fetchTTS = async (text: string): Promise<string | null> => {
    try {
        const response = await fetch("http://localhost:5001/synthesize", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                text,
            }),
        });
        const data = await response.json();
        return data.audio || null;
    } catch (error) {
        console.error("🔴 Error fetching TTS audio:", error);
        return null;
    }
};

// Text animation component
interface AnimatedTextProps {
    text: string;
    el?: React.ElementType;
    className?: string;
}

const AnimatedText = ({
                          text,
                          el: Wrapper = "p",
                          className,
                      }: AnimatedTextProps) => {
    return (
        <Wrapper className={className}>
            <span className="sr-only">{text}</span>

            <motion.span
                variants={{
                    visible: { transition: { staggerChildren: 0.1 } },
                    hidden: {},
                }}
                initial="hidden"
                animate="visible"
                aria-hidden
            >
                {text.split("").map((char, charIndex) => (
                    <motion.span
                        variants={defaultAnimation}
                        key={`${char}-${charIndex}`}
                        className="inline-block"
                    >
                        {char === " " ? "\u00A0" : char}
                    </motion.span>
                ))}
            </motion.span>
        </Wrapper>
    );
};

const SESSION_DURATION = 125;

const MeditationProgress: React.FC = () => {
    const { isConnected, wsRef } = useEEGStreaming();
    const [progress, setProgress] = useState(0);
    const [currentGuidance, setCurrentGuidance] = useState("Breathe deeply and relax...");
    const [audioSrc, setAudioSrc] = useState<string | null>(null);
    const [guidancePhrases, setGuidancePhrases] = useState<string[]>([]);
    const [phrasesAudio, setPhrasesAudio] = useState<(string | null)[]>([]);
    const [phraseIndex, setPhraseIndex] = useState(0);
    const [animateText, setAnimateText] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [isMusicMuted, setIsMusicMuted] = useState(false);

    const audioRef = useRef<HTMLAudioElement>(null);
    const musicRef = useRef<HTMLAudioElement>(null);
    const audioPlayingRef = useRef<boolean>(false);
    const navigate = useNavigate();

    // Queue for incoming guidance messages
    const pendingGuidanceRef = useRef<Array<{ phrases: string[], audioSrcs: (string | null)[] }>>([]);
    const isDisplayingRef = useRef(false);
    const timerCompletedRef = useRef(false);
    const guidanceCompletedRef = useRef(false);

    // Track if we've received at least one guidance message
    const hasReceivedGuidanceRef = useRef(false);

    const fadeOutMusic = () => {
        if (!musicRef.current) return;

        let fadeInterval = setInterval(() => {
            // @ts-ignore
            if (musicRef.current.volume > 0.05) {
                // @ts-ignore
                musicRef.current.volume -= 0.05; // Reduce volume gradually
            } else {
                // @ts-ignore
                musicRef.current.volume = 0;
                // @ts-ignore
                musicRef.current.pause(); // Stop music completely
                clearInterval(fadeInterval);
            }
        }, 500); // Reduce every 500ms (0.5 sec)
    };

    // Toggle mute state
    const toggleMute = () => {
        setIsMuted(!isMuted);

        // Immediately apply mute state to current audio if playing
        if (audioRef.current) {
            audioRef.current.muted = !isMuted;
        }
    };

    const toggleMusicMute = () => {
        setIsMusicMuted(!isMusicMuted);
        if (musicRef.current) {
            musicRef.current.muted = !isMusicMuted;
        }
    };

    // Handle session timer
    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
                    fadeOutMusic(); // 🔽 Fade out music when session ends
                    timerCompletedRef.current = true;

                    // Only redirect if we've completed all guidance or never received any
                    if (guidanceCompletedRef.current ||
                        (!hasReceivedGuidanceRef.current && pendingGuidanceRef.current.length === 0)) {
                        setTimeout(() => navigate("/meditation/summary"), 2000);
                    }
                    return 100;
                }
                return prev + (100 / SESSION_DURATION);
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [navigate]);

    // Listen for AI guidance from WebSocket
    useEffect(() => {
        if (!wsRef.current) return;

        const socket = wsRef.current;
        const messageHandler = async (event: MessageEvent) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type === "ai_response") {
                    console.log("🧘 AI Guidance Received:", data.data);
                    hasReceivedGuidanceRef.current = true;
                    guidanceCompletedRef.current = false;

                    // Break guidance into meaningful phrases
                    const newPhrases = data.data
                        .split(/[.,;?!]\s+/)
                        .filter((phrase: string) => phrase.trim().length > 0)
                        .map((phrase: string) => {
                            const trimmed = phrase.trim();
                            return /[.,;?!]$/.test(trimmed) ? trimmed : trimmed + ".";
                        });

                    // Fetch TTS for each phrase separately with slower speed
                    const audioPromises = newPhrases.map(phrase => fetchTTS(phrase));
                    const audioSrcs = await Promise.all(audioPromises);

                    // Add new phrases and their audio sources to the queue
                    pendingGuidanceRef.current.push({
                        phrases: newPhrases,
                        audioSrcs: audioSrcs
                    });

                    // If we're not currently displaying phrases, start processing the queue
                    if (!isDisplayingRef.current && guidancePhrases.length === 0) {
                        processNextGuidance();
                    }
                }
            } catch (error) {
                console.error("⚠️ Error parsing WebSocket message:", error);
            }
        };

        socket.addEventListener('message', messageHandler);

        return () => {
            socket.removeEventListener('message', messageHandler);
        };
    }, [isConnected]);

    // Process the next set of guidance phrases from the queue
    const processNextGuidance = () => {
        if (pendingGuidanceRef.current.length === 0) {
            isDisplayingRef.current = false;
            guidanceCompletedRef.current = true;

            // If timer has already completed, now we can navigate away
            if (timerCompletedRef.current) {
                setTimeout(() => navigate("/meditation/summary"), 2000);
            }
            return;
        }

        isDisplayingRef.current = true;
        const nextGuidance = pendingGuidanceRef.current.shift();

        if (nextGuidance && nextGuidance.phrases.length > 0) {
            setGuidancePhrases(nextGuidance.phrases);
            setPhrasesAudio(nextGuidance.audioSrcs);
            setPhraseIndex(0);

            // Reset animation state
            setAnimateText(false);

            // Short delay to ensure state updates properly
            setTimeout(() => {
                setCurrentGuidance(nextGuidance.phrases[0]);
                setAudioSrc(nextGuidance.audioSrcs[0]);
                setAnimateText(true);

                // Play audio as soon as we set animateText to true if not muted
                if (audioRef.current && !isMuted) {
                    audioRef.current.muted = false;
                    audioRef.current.play().catch(e => {
                        console.error("Audio playback error:", e);
                    });
                    audioPlayingRef.current = true;
                }
            }, 100);
        }
    };

    // Handle audio playback when src changes
    useEffect(() => {
        if (audioRef.current && audioSrc) {
            audioRef.current.pause();
            audioRef.current.load();
            audioRef.current.muted = isMuted;

            // We'll play the audio when animation starts, not here
            audioPlayingRef.current = false;
        }
    }, [audioSrc, isMuted]);

    // Effect to play audio when animateText becomes true
    useEffect(() => {
        if (animateText && audioRef.current && !audioPlayingRef.current && !isMuted) {
            console.log("Text animation starting, playing audio for phrase:", phraseIndex);
            audioRef.current.play().catch(e => {
                console.error("Audio play error:", e);
            });
            audioPlayingRef.current = true;
        }
    }, [animateText, phraseIndex, isMuted]);

    // Effect to apply mute changes to audio element
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = isMuted;

            // If we're unmuting and the text is currently animating but audio isn't playing, start it
            if (!isMuted && animateText && !audioPlayingRef.current) {
                audioRef.current.play().catch(e => {
                    console.error("Audio play error on unmute:", e);
                });
                audioPlayingRef.current = true;
            }
        }
    }, [isMuted, animateText]);

    // Cycle through guidance phrases
    useEffect(() => {
        if (musicRef.current) {
            musicRef.current.volume = 0.2; // Lower volume so voiceover is clear
            musicRef.current.loop = true;
            musicRef.current.play().catch(e => console.error("Music playback error:", e));
        }

        if (guidancePhrases.length === 0) return;

        const phraseTimer = setTimeout(() => {
            // Reset animation and prepare for next phrase
            setAnimateText(false);

            // Wait for a short moment before moving to next phrase
            setTimeout(() => {
                // Move to next phrase
                setPhraseIndex((prev) => {
                    const nextIndex = prev + 1;

                    // If we've reached the end of current phrases
                    if (nextIndex >= guidancePhrases.length) {
                        // Check if there's more guidance in the queue
                        if (pendingGuidanceRef.current.length > 0) {
                            // Process the next set of phrases after a short delay
                            setTimeout(processNextGuidance, 7000);
                            return prev; // Return current index as we'll reset it in processNextGuidance
                        } else {
                            // If no more guidance, loop back to beginning or complete

                            // If the timer has already completed and we finished all guidance, navigate away
                            if (timerCompletedRef.current) {
                                setTimeout(() => navigate("/meditation/summary"), 2000);
                                return prev;
                            }

                            // Otherwise just loop back to beginning
                            setCurrentGuidance(guidancePhrases[0]);
                            setAudioSrc(phrasesAudio[0]);
                            isDisplayingRef.current = false;
                            return 0;
                        }
                    }

                    // Continue with next phrase in current guidance
                    setCurrentGuidance(guidancePhrases[nextIndex]);
                    setAudioSrc(phrasesAudio[nextIndex]);
                    return nextIndex;
                });

                // After setting the new phrase and audio source, start animation
                // Audio will play automatically due to the useEffect watching animateText
                setAnimateText(true);
            }, 500);

        }, 7000); // Show each phrase for 7 seconds (increased to accommodate slower voiceover)

        return () => clearTimeout(phraseTimer);
    }, [phraseIndex, guidancePhrases, phrasesAudio, navigate]);

    // Handle audio playback completion
    const handleAudioEnd = () => {
        console.log("Audio playback completed for phrase:", phraseIndex);
        audioPlayingRef.current = false;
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

                <p className="mt-4 text-lg text-gray-600 drop-shadow">
                    {progress < 100 ? (
                        <>
                            Relax, breathe, and focus. Your session will complete in{" "}
                            <strong>{Math.ceil((100 - progress) * (SESSION_DURATION / 100))} seconds</strong>.
                        </>
                    ) : (
                        <>
                            <strong>Time complete.</strong> {!guidanceCompletedRef.current && "Finishing final guidance..."}
                        </>
                    )}
                </p>

                {/* Progress Bar */}
                <div className="w-full bg-white/30 rounded-full h-4 mt-6 overflow-hidden">
                    <motion.div
                        className="h-full bg-purple-500 rounded-full"
                        style={{ width: `${progress}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 1 }}
                    />
                </div>

                {/* AI-generated Meditation Guidance with character animation */}
                <motion.div
                    className="mt-10 text-xl text-gray-100 italic bg-gray-800/20 p-8 rounded-xl shadow-md min-h-[180px] flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                >
                    <div className="w-full flex items-center justify-center">
                        {animateText && (
                            <AnimatedText
                                text={currentGuidance}
                                className="text-center leading-relaxed"
                            />
                        )}
                    </div>
                </motion.div>

                {/* Audio player (hidden but functional) */}
                {audioSrc && (
                    <audio
                        ref={audioRef}
                        onEnded={handleAudioEnd}
                        style={{ display: 'none' }}
                    >
                        <source src={audioSrc} type="audio/mpeg" />
                    </audio>
                )}

                {/* Background Music Audio */}
                <audio ref={musicRef} src={BACKGROUND_MUSIC_URL} autoPlay loop muted={isMusicMuted} />

                {/* Controls */}
                <div className="flex justify-center items-center mt-6 space-x-4">
                    {/* Mute Voice Guidance */}
                    <button
                        onClick={toggleMute}
                        className="p-2 px-4 bg-white/30 hover:bg-white/40 rounded-full transition-colors duration-300 flex items-center justify-center space-x-2"
                    >
                        {isMuted ? "🔇 Unmute Voice" : "🔊 Mute Voice"}
                    </button>

                    {/* Mute Background Music */}
                    <button
                        onClick={toggleMusicMute}
                        className="p-2 px-4 bg-white/30 hover:bg-white/40 rounded-full transition-colors duration-300 flex items-center justify-center space-x-2"
                    >
                        {isMusicMuted ? "🎵 Unmute Music" : "🔕 Mute Music"}
                    </button>
                </div>


                {/* Completion Message */}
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
