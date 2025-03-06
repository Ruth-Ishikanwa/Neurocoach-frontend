import React from "react";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";

interface SocialNetwork {
    name: string;
    url: string;
    className: string;
}

interface FooterProps {
    data?: {
        social: SocialNetwork[];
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

const Footer: React.FC<FooterProps> = ({ data }) => {
    if (!data) return null;

    return (
        <footer className="bg-gray-900 text-white py-6">
            <div className="container mx-auto text-center">
                <AnimatedSection>
                    <ul className="flex justify-center space-x-6">
                        {data.social.map((network) => (
                            <li key={network.name}>
                                <a href={network.url} className="text-gray-400 hover:text-white">
                                    <i className={network.className}></i>
                                </a>
                            </li>
                        ))}
                    </ul>
                    <ul className="mt-4 text-sm text-gray-400">
                        <li>&copy; Copyright 2025 Neuro Coach</li>
                        <li>
                            Design by <a href="http://www.styleshout.com/" className="text-blue-400 hover:underline">Styleshout</a>
                        </li>
                    </ul>
                </AnimatedSection>
                <div className="mt-4">
                    <a className="text-blue-400 hover:underline" href="#home" title="Back to Top">
                        <i className="icon-up-open text-2xl"></i>
                    </a>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
