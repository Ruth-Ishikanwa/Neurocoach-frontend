import { motion } from "framer-motion";
import { useState, useEffect } from "react";

interface AnimatedBlobProps {
    color: string;
    size: number;
    initialPosition: { top?: string; left?: string; bottom?: string; right?: string };
}

const AnimatedBlob: React.FC<AnimatedBlobProps> = ({ color, size, initialPosition }) => {
    const generateRandomMotion = () => ({
        x: [0, Math.random() * 300 - 150, Math.random() * 300 - 150, 0],
        y: [0, Math.random() * 200 - 100, Math.random() * 200 - 100, 0],
        scale: [1, Math.random() * 0.6 + 0.9, 1],
        rotate: [0, Math.random() * 360, 0],
        duration: Math.random() * 15 + 10, // Random duration between 10s - 25s
    });

    const [motionProps, setMotionProps] = useState(generateRandomMotion());

    useEffect(() => {
        const interval = setInterval(() => {
            setMotionProps(generateRandomMotion()); // Update motion every 20 seconds
        }, 20000);
        return () => clearInterval(interval);
    }, []);

    return (
        <motion.div
            className="absolute mix-blend-soft-light"
            style={{
                backgroundColor: color,
                width: `${size}px`,
                height: `${size}px`,
                borderRadius: "50%",
                filter: "blur(250px)", // Smooth background
                opacity: 0.35, // Softer effect
                ...initialPosition,
            }}
            animate={motionProps}
            transition={{
                duration: motionProps.duration,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
            }}
        />
    );
};

export default AnimatedBlob;
