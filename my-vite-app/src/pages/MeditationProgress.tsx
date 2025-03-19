import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useEEGStreaming } from "@/config/EEGStreamingContext.tsx";

// Animation variants for text
const defaultAnimation = {
    hidden: {
        opacity: 0,
    },
    visible: {
        opacity: 1,
    },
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

const SESSION_DURATION = 125; // Meditation duration in seconds

const MeditationProgress: React.FC = () => {
    const { isConnected, wsRef } = useEEGStreaming();
    const [progress, setProgress] = useState(0);
    const [currentGuidance, setCurrentGuidance] = useState("Breathe deeply and relax...");
    const [guidancePhrases, setGuidancePhrases] = useState<string[]>([]);
    const [phraseIndex, setPhraseIndex] = useState(0);
    const [animateText, setAnimateText] = useState(true);
    const navigate = useNavigate();

    // Queue for incoming guidance messages
    const pendingGuidanceRef = useRef<string[][]>([]);
    const isDisplayingRef = useRef(false);
    const timerCompletedRef = useRef(false);
    const guidanceCompletedRef = useRef(false);

    // Track if we've received at least one guidance message
    const hasReceivedGuidanceRef = useRef(false);

    // Handle session timer
    useEffect(() => {
        const interval = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    clearInterval(interval);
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
        socket.onmessage = (event) => {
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

                    // Add new phrases to the queue instead of immediately replacing current phrases
                    pendingGuidanceRef.current.push(newPhrases);

                    // If we're not currently displaying phrases, start processing the queue
                    if (!isDisplayingRef.current && guidancePhrases.length === 0) {
                        processNextGuidance();
                    }
                }
            } catch (error) {
                console.error("⚠️ Error parsing WebSocket message:", error);
            }
        };

        return () => {
            socket.onmessage = null;
        };
    }, [isConnected, guidancePhrases.length]);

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
        const nextPhrases = pendingGuidanceRef.current.shift();

        if (nextPhrases && nextPhrases.length > 0) {
            setGuidancePhrases(nextPhrases);
            setPhraseIndex(0);

            // Reset animation state
            setAnimateText(false);
            setTimeout(() => {
                setCurrentGuidance(nextPhrases[0]);
                setAnimateText(true);
            }, 100);
        }
    };

    // Cycle through guidance phrases
    useEffect(() => {
        if (guidancePhrases.length === 0) return;

        const phraseTimer = setTimeout(() => {
            // Reset animation and prepare for next phrase
            setAnimateText(false);

            setTimeout(() => {
                // Move to next phrase
                setPhraseIndex((prev) => {
                    const nextIndex = prev + 1;

                    // If we've reached the end of current phrases
                    if (nextIndex >= guidancePhrases.length) {
                        // Check if there's more guidance in the queue
                        if (pendingGuidanceRef.current.length > 0) {
                            // Process the next set of phrases after a short delay
                            setTimeout(processNextGuidance, 1000);
                            return prev; // Return current index as we'll reset it in processNextGuidance
                        } else {
                            // If no more guidance, loop back to beginning or complete
                            guidanceCompletedRef.current = true;

                            // If the timer has already completed and we finished all guidance, navigate away
                            if (timerCompletedRef.current) {
                                setTimeout(() => navigate("/meditation/summary"), 2000);
                                return prev;
                            }

                            // Otherwise just loop back to beginning
                            setCurrentGuidance(guidancePhrases[0]);
                            isDisplayingRef.current = false;
                            return 0;
                        }
                    }

                    // Continue with next phrase in current guidance
                    setCurrentGuidance(guidancePhrases[nextIndex]);
                    return nextIndex;
                });

                setAnimateText(true);
            }, 500);

        }, 6000); // Show each phrase for 6 seconds

        return () => clearTimeout(phraseTimer);
    }, [phraseIndex, guidancePhrases, animateText, navigate]);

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
                    className="mt-6 text-xl text-gray-100 italic bg-gray-800/20 p-8 rounded-xl shadow-md min-h-[180px] flex items-center justify-center"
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
