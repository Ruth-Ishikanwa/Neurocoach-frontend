import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import SecurityContext from '@/config/SecurityContext.ts';
import Navbar from '@/pages/Navbar.tsx';

const Account: React.FC = () => {
    const { userInfo, logout } = useContext(SecurityContext);
    const navigate = useNavigate();

    const menuItems = [
        { title: 'Personal Information', icon: '👤', action: () => navigate('/personal-info') },
        { title: 'Logout', icon: '🚪', action: logout },
    ];

    return (
        <section className="text-center py-20 px-6 relative overflow-hidden text-white w-screen min-h-screen flex flex-col items-center bg-gradient-to-b from-blue-800 to-green-600">
            <Navbar />
            <div className="container mx-auto py-10 px-6 text-center">
                <h2 className="text-5xl font-extrabold mb-8 drop-shadow-lg">Welcome, {userInfo?.given_name || 'User'}! 👋</h2>
                <p className="text-purple-200 text-lg max-w-3xl mx-auto font-medium">
                    Manage your profile and settings effortlessly.
                </p>
            </div>

            {/* Account Dashboard */}
            <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 px-6 py-10">
                {/* Sidebar */}
                <aside className="md:col-span-1 bg-white/20 backdrop-blur-lg shadow-md rounded-xl p-6 text-white">
                    <h3 className="text-xl font-semibold mb-6">Dashboard</h3>
                    <nav className="flex flex-col gap-4">
                        {menuItems.map((item, index) => (
                            <button
                                key={index}
                                onClick={item.action}
                                className="flex items-center gap-3 text-lg font-medium text-white hover:text-blue-300 transition"
                            >
                                <span className="text-2xl">{item.icon}</span> {item.title}
                            </button>
                        ))}
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-3 text-lg font-medium text-white hover:text-blue-300 transition"
                        >
                            <span className="text-2xl">🔙</span> Go Back
                        </button>
                    </nav>
                </aside>

                {/* Main Content */}
                <main className="md:col-span-3 bg-white/10 backdrop-blur-lg shadow-md rounded-xl p-10 text-white">
                    <h2 className="text-3xl font-bold mb-6">Account Overview</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
                        {menuItems.map((item, index) => (
                            <div
                                key={index}
                                onClick={item.action}
                                className="flex flex-col items-center justify-center p-8 bg-white/20 shadow-lg rounded-lg hover:bg-white/30 cursor-pointer transition"
                            >
                                <div className="text-4xl mb-4">{item.icon}</div>
                                <h3 className="text-lg font-semibold">{item.title}</h3>
                            </div>
                        ))}
                    </div>
                </main>
            </div>

            {/* Decorative Waves */}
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
