import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send, Bot, User, Sparkles } from 'lucide-react';

function ChatAi({ problem }) {
    const [messages, setMessages] = useState([
        { role: 'model', parts: [{ text: "Hi! I'm your AI coding assistant. How can I help you with this problem today?" }] },
        { role: 'user', parts: [{ text: "I'm looking for some guidance on the logic." }] }
    ]);

    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const onSubmit = async (data) => {
        const userMessage = data.message;
        setMessages(prev => [...prev, { role: 'user', parts: [{ text: userMessage }] }]);
        reset();

        try {
            const response = await axiosClient.post("/ai/chat", {
                messages: messages,
                title: problem.title,
                description: problem.description,
                testCases: problem.visibleTestCases,
                startCode: problem.startCode
            });

            setMessages(prev => [...prev, {
                role: 'model',
                parts: [{ text: response.data.message }]
            }]);
        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => [...prev, {
                role: 'model',
                parts: [{ text: "Sorry, I encountered an error. Please try again." }]
            }]);
        }
    };

    return (
        <div className="flex flex-col h-screen max-h-[85vh] min-h-[500px] bg-base-100 rounded-2xl border border-base-300 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b bg-base-200/50 backdrop-blur-md flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-sm">AI Assistant</h3>
                        <p className="text-[10px] uppercase tracking-wider opacity-60 flex items-center gap-1">
                            <Sparkles size={10} className="text-yellow-500" /> 
                            Context: {problem?.title || "Coding Problem"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-dot-pattern">
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`chat ${msg.role === "user" ? "chat-end" : "chat-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                    >
                        <div className="chat-image avatar">
                            <div className="w-10 rounded-full border border-base-300 bg-base-100 p-1 flex items-center justify-center">
                                {msg.role === "user" ? (
                                    <User size={20} className="text-secondary" />
                                ) : (
                                    <Bot size={20} className="text-primary" />
                                )}
                            </div>
                        </div>
                        
                        <div className="chat-header opacity-50 text-[10px] mb-1 font-mono uppercase tracking-tighter">
                            {msg.role === "user" ? "You" : "Assistant"}
                        </div>

                        <div className={`chat-bubble shadow-md max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap ${
                            msg.role === "user" 
                                ? "bg-primary text-primary-content" 
                                : "bg-base-200 text-base-content border border-base-300"
                        }`}>
                            {msg.parts[0].text}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form 
                onSubmit={handleSubmit(onSubmit)} 
                className="p-4 bg-base-100 border-t border-base-200"
            >
                <div className="relative flex items-center group">
                    <input 
                        placeholder="Ask about logic, complexity, or bugs..." 
                        className={`input input-bordered w-full pr-14 rounded-2xl bg-base-200/50 focus:bg-base-100 transition-all duration-200 outline-none border-base-300 focus:border-primary/50 shadow-inner ${
                            errors.message ? 'border-error' : ''
                        }`}
                        {...register("message", { required: true, minLength: 1 })}
                        autoComplete="off"
                    />
                    <button 
                        type="submit" 
                        className={`absolute right-2 btn btn-circle btn-sm transition-all duration-300 ${
                            errors.message 
                                ? "btn-ghost opacity-20" 
                                : "btn-primary shadow-lg shadow-primary/20 hover:scale-105"
                        }`}
                        disabled={errors.message}
                    >
                        <Send size={16} />
                    </button>
                </div>
                {errors.message && (
                    <p className="text-[10px] text-error mt-2 ml-2 font-medium">Please enter a message to continue.</p>
                )}
            </form>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 5px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: hsl(var(--bc) / 0.1);
                    border-radius: 10px;
                }
                .bg-dot-pattern {
                    background-image: radial-gradient(hsl(var(--bc) / 0.05) 1px, transparent 1px);
                    background-size: 20px 20px;
                }
            `}</style>
        </div>
    );
}

export default ChatAi;