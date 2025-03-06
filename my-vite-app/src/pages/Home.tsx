import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import ParticlesBg from "particles-bg";
import Navbar from "./Navbar";
import About from "@/pages/About.tsx";
import Portfolio from "@/pages/Portfolio.tsx";
import Contact from "@/pages/Contact.tsx"; // Import the Navbar component

interface HeaderProps {
    data?: {
        gitlab: string;
        name: string;
        description: string;
    };
}

const AnimatedSection: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: false, amount: 0.2 });

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 40 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 1 }}
            className={className}
        >
            {children}
        </motion.div>
    );
};

const Home: React.FC<HeaderProps> = ({ data }) => {
    if (!data) return null;

    const { gitlab, name, description } = data;

    return (
        <div>
        <header id="home" className="relative text-white h-screen flex flex-col justify-between">
            <Navbar />
            <ParticlesBg type="circle" bg={true} />

            <div className="flex flex-col items-center justify-center flex-grow text-center px-6">
                <AnimatedSection>
                    <h1 className="text-8xl font-bold">{name}</h1>
                </AnimatedSection>
            </div>

            <div className="text-center pb-20">
                <AnimatedSection>
                    <h3 className="text-lg max-w-5xl mx-auto">{description}</h3>
                    <ul className="mt-8">
                        <a href={gitlab} className="bg-gray-400 text-white px-6 py-3 rounded-md hover:bg-gray-700">
                            <i className="fa fa-github"></i> Our Project
                        </a>
                    </ul>
                </AnimatedSection>
            </div>

            <p className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
                <a className="text-white hover:text-yellow-400" href="#about">
                    <i className="icon-down-circle text-3xl"></i>
                </a>
            </p>
        </header>
            <About />
            <Portfolio />
            <Contact />
        </div>
    );
};

export default Home;