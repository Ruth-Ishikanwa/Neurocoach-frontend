import React, { useContext } from "react";
import SecurityContext from "@/config/SecurityContext.ts";

import { Link as ScrollLink } from "react-scroll";

const Navbar: React.FC = () => {
    const { isAuthenticated, login, logout, isLoading } = useContext(SecurityContext);

    return (
        <nav className="fixed top-0 w-full bg-black bg-opacity-50 py-4 flex justify-center items-center">
            <div className="flex flex-col md:flex-row justify-center items-center w-full max-w-4xl">
                {/* Navigation Links */}
                <ul className="flex flex-wrap justify-center space-x-6">
                    {["home", "about", "dashboard", "portfolio", "contact"].map((section) => (
                        <li key={section}>
                            <ScrollLink
                                to={section}
                                smooth={true}
                                duration={800}
                                className="text-white cursor-pointer hover:text-yellow-400"
                            >
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                            </ScrollLink>
                        </li>
                    ))}

                    {isAuthenticated && (
                        <li>
                            <a className="text-white hover:text-yellow-400" href="/account">Account</a>
                        </li>
                    )}
                </ul>

                {!isLoading && (
                    <div className="mt-4 md:mt-0 md:ml-6">
                        {!isAuthenticated ? (
                            <button onClick={login} className="px-4 py-2 text-white bg-purple-950 rounded hover:bg-purple-700">
                                Log In
                            </button>
                        ) : (
                            <button onClick={logout} className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-800">
                                Log Out
                            </button>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
