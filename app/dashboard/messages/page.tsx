"use client";

import React, { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";
import type { Message } from "@/types/message";
import { useRouter } from "next/navigation";

export default function MessageList() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const router = useRouter()

    useEffect(() => {
        const loadMessages = async () => {
            try {
                setLoading(true);
                setMessages([])
                // Simulate API call - replace with actual API call
                // const messages = await messagesApi.getMessages();
                // setMessages(messages);
            } catch (e: any) {
                // Log error for debugging but don't show to user
                console.error('Failed to load messages:', e);
                // Keep empty messages - component will render empty state
            } finally {
                setLoading(false);
            }
        };

        loadMessages();
    }, [router]);

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="flex items-center space-x-4 mb-8">
                <MessageCircle className="w-6 h-6 text-purple-600" />
                <h2 className="text-2xl font-bold text-gray-900">Product Messages</h2>
            </div>

            <div className="space-y-8">
                {!messages.length && !loading && <p>There are no messages</p>}
            </div>
        </div>
    );
}

/**
 * TODO: investigate Not all code paths return a value. and properly add the message property from the api points.
 */