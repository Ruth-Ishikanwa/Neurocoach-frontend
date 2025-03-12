import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Zmage from "react-zmage";
import DefaultLayout from "@/layouts/default.tsx";

interface Project {
    title: string;
    image: string;
    url: string;
}

const portfolioProjects: Project[] = [
    {
        title: "Canadian Wanderlust",
        image: "01.jpg",
        url: "https://www.canadianwanderlust.com"
    },
    {
        title: "Fury Fighting Gear",
        image: "02.jpg",
        url: "http://www.timbakerdev.com"
    },
    {
        title: "Original Thai Food",
        image: "03.jpg",
        url: "http://www.timbakerdev.com/originalthaifood.github.io"
    },
    {
        title: "Resume Website",
        image: "04.jpg",
        url: "http://www.timbakerdev.com"
    },
    {
        title: "Smirkspace",
        image: "05.jpg",
        url: "http://www.smirkspace.com"
    },
    {
        title: "Canadian Wanderlust",
        image: "06.jpg",
        url: "https://www.canadianwanderlust.com"
    }
];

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

const Portfolio: React.FC = () => {
    return (
    <DefaultLayout>
        <section id="portfolio" className="py-16 bg-gray-100 text-center">
            <AnimatedSection>
                <div className="container mx-auto px-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-6">Check Out Some of My Works</h1>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        {portfolioProjects.map((project, index) => (
                            <AnimatedSection key={index} className="bg-white p-4 rounded shadow-md">
                                <a href={project.url} target="_blank" rel="noopener noreferrer">
                                    <Zmage alt={project.title} src={`images/portfolio/${project.image}`} className="rounded" />
                                </a>
                                <div className="mt-2 text-lg font-semibold">{project.title}</div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </AnimatedSection>
        </section>
    </DefaultLayout>
    );
};

export default Portfolio;
