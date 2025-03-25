import React, { useContext, useState } from 'react';
import SecurityContext from '@/config/SecurityContext.ts'
import {Navigate, useNavigate} from 'react-router-dom';

const PersonalInfo: React.FC = () => {
    const { isAuthenticated, userInfo, loggedInUser, logout } = useContext(SecurityContext);
    const navigate = useNavigate();


    // Redirect to login if not authenticated
    if (!isAuthenticated) {
        return <Navigate to="/login" />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white px-4 py-8">
            <div className="max-w-4xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        User Profile
                    </h1>
                    <p className="text-gray-300 mt-2">
                        Manage your account information and preferences
                    </p>
                </header>

                <div className="bg-gray-800/70 backdrop-blur-md rounded-lg shadow-xl overflow-hidden border border-gray-700/50">
                    {/* Profile header with avatar */}
                    <div className="p-6 bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-b border-gray-700 flex items-center">
                        <div className="w-20 h-20 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-3xl font-bold mr-4">
                            {loggedInUser?.charAt(0) || 'U'}
                        </div>
                        <div>
                            <h2 className="text-2xl font-semibold">{loggedInUser || 'User'}</h2>
                            <p className="text-gray-400">{userInfo?.email || 'No email available'}</p>
                        </div>
                        <div className="ml-auto">
                            <button
                                onClick={() => window.open(`${import.meta.env.VITE_KC_URL}/realms/${import.meta.env.VITE_KC_REALM}/account/#/security/signingin`, '_blank')}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg mr-2 transition-colors"
                            >
                                Edit Profile
                            </button>
                            <button
                                onClick={logout}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                            >
                                Logout
                            </button>
                        </div>
                    </div>

                    {/* Profile info */}
                    <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Display user information from userInfo object */}
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-gray-400 text-sm">Full Name</h3>
                                        <p>{`${userInfo?.given_name || ''} ${userInfo?.family_name || ''}`}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm">Email</h3>
                                        <p>{userInfo?.email || 'Not provided'}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm">Username</h3>
                                        <p>{userInfo?.preferred_username || 'Not provided'}</p>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <h3 className="text-gray-400 text-sm">Email Verified</h3>
                                        <p>{userInfo?.email_verified ? 'Yes' : 'No'}</p>
                                    </div>
                                    <div>
                                        <h3 className="text-gray-400 text-sm">Account ID</h3>
                                        <p className="text-sm font-mono">{userInfo?.sub || 'Not available'}</p>
                                    </div>
                                </div>
                            </div>
                    </div>

                    {/* Account Settings Section */}
                    <div className="p-6 border-t border-gray-700">
                        <h3 className="text-xl font-semibold mb-4">Account Settings</h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                                <div>
                                    <h4 className="font-medium">Password Management</h4>
                                    <p className="text-sm text-gray-400">Change your account password</p>
                                </div>
                                <button
                                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors"
                                    onClick={() => window.open(`${import.meta.env.VITE_KC_URL}/realms/${import.meta.env.VITE_KC_REALM}/account/account-security/signing-in`, '_blank')}
                                >
                                    Change Password
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                                <div>
                                    <h4 className="font-medium">Two-Factor Authentication</h4>
                                    <p className="text-sm text-gray-400">Enhance your account security</p>
                                </div>
                                <button
                                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg transition-colors"
                                    onClick={() => window.open(`${import.meta.env.VITE_KC_URL}/realms/${import.meta.env.VITE_KC_REALM}/account/account-security/signing-in`, '_blank')}
                                >
                                    Setup 2FA
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sessions Section */}
                    <div className="p-6 border-t border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-semibold">Active Sessions</h3>
                            <button
                                className="px-4 py-2 bg-red-600/70 hover:bg-red-700 rounded-lg transition-colors"
                                onClick={() => window.open(`${import.meta.env.VITE_KC_URL}/realms/${import.meta.env.VITE_KC_REALM}/account/account-security/device-activity`, '_blank')}
                            >
                                Manage Sessions
                            </button>
                        </div>
                        <p className="text-gray-400">
                            View and manage your active sessions. You can terminate any suspicious activity.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PersonalInfo;