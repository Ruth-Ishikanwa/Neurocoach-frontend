import React from 'react';
import Navbar from "@/pages/Navbar.tsx";

const Account: React.FC = () => {
    return (
        <section className="text-center py-32 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center justify-start bg-gradient-to-b from-blue-800 to-green-600">
            <Navbar />
            <div className="container mx-auto py-10 px-6 text-center">
                <h2 className="text-6xl font-extrabold mb-12 drop-shadow-lg">Account Page</h2>
                <p className="text-purple-200 text-xl max-w-3xl mx-auto font-semibold">
                    Manage your profile and subscription details.
                </p>
            </div>

            <div className="absolute bottom-0 left-0 w-full">
                <svg
                    viewBox="0 0 1440 320"
                    className="w-full text-white"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        fillOpacity="1"
                        d="M0,288L80,272C160,256,320,224,480,213.3C640,203,800,213,960,218.7C1120,224,1280,224,1360,218.7L1440,213.3L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
                    ></path>
                </svg>
            </div>
        </section>
    );
};

export default Account;
