"use client";

import React, { useState, useEffect } from "react";
import { MessageCircle, User, Clock } from "lucide-react";
import type { Message, Conversation } from "@/types/message";
import { useRouter } from "next/navigation";
import { messagesApi } from "@/services/api/messages";
import { LoadingState } from "@/components/LoadingState";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function MessageList() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const loadConversations = async () => {
            try {
                setLoading(true);
                const conversationsData = await messagesApi.getConversations();
                // Ensure conversationsData is an array before setting
                if (Array.isArray(conversationsData)) {
                    setConversations(conversationsData);
                } else {
                    console.warn('Conversations API returned non-array data:', conversationsData);
                    setConversations([]);
                }
            } catch (e: any) {
                // Log error for debugging but don't show to user
                console.error('Failed to load conversations:', e);
                // Keep empty conversations - component will render empty state
                setConversations([]);
            } finally {
                setLoading(false);
            }
        };

        loadConversations();
    }, []);

    const handleMarkAsRead = async (conversationId: number) => {
        try {
            await messagesApi.markAsRead(conversationId);
            // Update local state to mark as read
            setConversations(prev =>
                prev.map(conv =>
                    conv.id === conversationId
                        ? { ...conv, unread_count: 0 }
                        : conv
                )
            );
        } catch (error) {
            console.error('Failed to mark conversation as read:', error);
        }
    };

    const handleDeleteConversation = async (conversationId: number) => {
        try {
            await messagesApi.deleteConversation(conversationId);
            // Remove from local state
            setConversations(prev => prev.filter(conv => conv.id !== conversationId));
        } catch (error) {
            console.error('Failed to delete conversation:', error);
        }
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-6">
                <div className="flex items-center space-x-4 mb-8">
                    <MessageCircle className="w-6 h-6 text-purple-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Product Messages</h2>
                </div>
                <LoadingState variant="skeleton" count={3} />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="flex items-center space-x-4 mb-8">
                <MessageCircle className="w-6 h-6 text-purple-600" />
                <h2 className="text-2xl font-bold text-gray-900">Product Messages</h2>
            </div>

            <div className="space-y-4">
                {conversations.length === 0 ? (
                    <Card>
                        <CardContent className="p-8 text-center">
                            <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
                            <p className="text-gray-500">When customers message you about your products, they'll appear here.</p>
                        </CardContent>
                    </Card>
                ) : (
                    conversations.map((conversation) => (
                        <Card key={conversation.id} className="hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <User className="w-8 h-8 text-gray-400" />
                                        <div>
                                            <CardTitle className="text-lg">
                                                {conversation.other_user?.username || 'Unknown User'}
                                            </CardTitle>
                                            <p className="text-sm text-gray-500">
                                                Product: {conversation.product?.title || 'Unknown Product'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {conversation.unread_count > 0 && (
                                            <Badge variant="destructive">
                                                {conversation.unread_count} new
                                            </Badge>
                                        )}
                                        <Clock className="w-4 h-4 text-gray-400" />
                                        <span className="text-sm text-gray-500">
                                            {conversation.last_message?.created_at
                                                ? new Date(conversation.last_message.created_at).toLocaleDateString()
                                                : 'No date'
                                            }
                                        </span>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="pt-0">
                                <p className="text-gray-700 mb-4">
                                    {conversation.last_message?.content || 'No messages yet'}
                                </p>
                                <div className="flex space-x-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => router.push(`/dashboard/messages/${conversation.id}`)}
                                    >
                                        View Conversation
                                    </Button>
                                    {conversation.unread_count > 0 && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleMarkAsRead(conversation.id)}
                                        >
                                            Mark as Read
                                        </Button>
                                    )}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleDeleteConversation(conversation.id)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}

/**
 * TODO: investigate Not all code paths return a value. and properly add the message property from the api points.
 */