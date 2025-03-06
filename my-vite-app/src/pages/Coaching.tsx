import React, { useState } from 'react';

const Coaching: React.FC = () => {
    const [message, setMessage] = useState<string>('');
    const [chat, setChat] = useState<{ user: string; text: string }[]>([]);

    const handleSend = () => {
        if (message.trim()) {
            setChat([...chat, { user: 'You', text: message }]);
            setMessage('');
        }
    };

    return (
        <div className="container mx-auto py-10 px-6 text-center">
            <h2 className="text-3xl font-bold text-gray-900">AI Coaching Session</h2>
            <div className="bg-gray-100 p-4 mt-4 rounded shadow-md max-w-lg mx-auto">
                {chat.map((msg, index) => (
                    <p key={index} className="text-gray-800 text-left">
                        <strong>{msg.user}: </strong>{msg.text}
                    </p>
                ))}
            </div>
            <div className="mt-4 flex justify-center gap-2">
                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask your Coach..."
                    className="border rounded p-2 w-64"
                />
                <button
                    onClick={handleSend}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                    Send
                </button>
            </div>
        </div>
    );
};

export default Coaching;
