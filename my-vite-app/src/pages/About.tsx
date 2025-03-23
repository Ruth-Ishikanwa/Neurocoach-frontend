import React from "react";
import { FaLinkedin } from "react-icons/fa";
import DefaultLayout from "@/layouts/default.tsx";

interface TeamMember {
    name: string;
    role: string;
    image: string;
    linkedin: string;
}

const team: TeamMember[] = [
    {
        name: "Sofiia",
        role: "Founder",
        image: "/images/sofia.jpg",
        linkedin: "https://www.linkedin.com/in/sofiia-hmyria-204842265/",
    },
    {
        name: "Ruth",
        role: "Engineering",
        image: "/images/ruth.jpg",
        linkedin: "https://www.linkedin.com/in/ruth-ishikanwa-2a7945275/",
    },
];

const About: React.FC = () => {
    return (
        <DefaultLayout>
        <section className="relative text-center py-32 px-6 overflow-hidden w-screen min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white via-indigo-400 to-blue-300 text-blue-800">
            <div className="absolute top-0 left-0 w-full h-1/3 bg-gradient-to-b from-white to-transparent"></div>

            <div className="container mx-auto max-w-6xl relative z-10">
                <h2 className="text-6xl font-extrabold mb-12 drop-shadow-lg">A job is worth doing together</h2>
                <p className="text-blue-700 text-xl max-w-3xl mx-auto font-semibold">
                    Meet the dedicated team at NeuroCoach, revolutionizing neuroscience-based coaching for enhanced mental well-being.
                </p>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-16 mt-16 w-full px-12 relative z-10">
                {team.map((member, index) => (
                    <div key={index} className="group relative mt-16 flex flex-col items-center justify-center w-full sm:w-2/3 md:w-1/2 lg:w-1/3 p-16 bg-white bg-opacity-10 rounded-2xl shadow-2xl transform hover:scale-105 transition-all overflow-hidden">
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-500 z-10"></div>
                        <img
                            src={member.image}
                            alt={member.name}
                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0"
                        />
                        <div className="relative z-10 flex flex-col items-center group-hover:opacity-0 transition-opacity duration-500">
                            <img
                                src={member.image}
                                alt={member.name}
                                className="w-48 h-48 object-cover rounded-full border-4 border-white shadow-lg"
                            />
                            <h3 className="mt-6 text-3xl font-bold text-white drop-shadow-md">{member.name}</h3>
                            <p className="text-gray-300 text-lg mt-2 font-medium">{member.role}</p>
                        </div>
                        <a href={member.linkedin} className="absolute bottom-6 text-blue-500 text-4xl hover:text-blue-600 transition-all z-20">
                            <FaLinkedin />
                        </a>
                    </div>
                ))}
            </div>
        </section>
        </DefaultLayout>
    );
};

export default About;
