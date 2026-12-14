"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { 
  MessageCircle, 
  Clock, 
  Search,
  Trash2,
  CheckCheck,
  Check,
  MoreVertical,
  Package
} from "lucide-react";
import type { Conversation } from "@/types/message";
import { useRouter } from "next/navigation";
import { messagesApi } from "@/services/api/messages";
import { LoadingState } from "@/components/LoadingState";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { effectiveRole } from "@/utils/roles";

type FilterType = 'all' | 'unread';

const CONVERSATIONS_PER_PAGE = 10;

export default function MessageList() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>('all');
  const [listPage, setListPage] = useState(1);
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = effectiveRole(user) === 'admin';

  const loadConversations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const conversationsData = await messagesApi.getConversations();
      if (Array.isArray(conversationsData)) {
        setConversations(conversationsData);
      } else {
        console.warn('Conversations API returned non-array data:', conversationsData);
        setConversations([]);
      }
    } catch (e: unknown) {
      console.error('Failed to load conversations:', e);
      setConversations([]);
      setError('Your conversations could not be loaded. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleMarkAsRead = async (conversationId: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await messagesApi.markAsRead(conversationId);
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

  const handleDeleteConversation = async (conversationId: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;
    
    try {
      await messagesApi.deleteConversation(conversationId);
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));
    } catch (error) {
      console.error('Failed to delete conversation:', error);
    }
  };

  const handleViewConversation = (conversationId: number) => {
    router.push(`/dashboard/messages/${conversationId}`);
  };

  const handleConversationKeyDown = (conversationId: number) =>
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      // Ignore keys bubbling from nested interactive elements.
      if (event.target !== event.currentTarget) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleViewConversation(conversationId);
      }
    };

  // Filter and search conversations
  const filteredConversations = useMemo(() => {
    let filtered = conversations;

    // Apply filter
    if (filter === 'unread') {
      filtered = filtered.filter(conv => conv.unread_count > 0);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(conv => 
        conv.other_user?.username?.toLowerCase().includes(query) ||
        conv.product?.title?.toLowerCase().includes(query) ||
        conv.last_message?.content?.toLowerCase().includes(query)
      );
    }

    // Sort by date (most recent first). Copy first: `filtered` can be the
    // conversations state array itself and sorting it would mutate state.
    return [...filtered].sort((a, b) => {
      const dateA = a.last_message?.created_at ? new Date(a.last_message.created_at).getTime() : 0;
      const dateB = b.last_message?.created_at ? new Date(b.last_message.created_at).getTime() : 0;
      return dateB - dateA;
    });
  }, [conversations, searchQuery, filter]);

  // Client-side pagination over the (fully loaded) filtered list.
  const totalPages = Math.max(
    1,
    Math.ceil(filteredConversations.length / CONVERSATIONS_PER_PAGE)
  );
  const currentPage = Math.min(listPage, totalPages);
  const pagedConversations = filteredConversations.slice(
    (currentPage - 1) * CONVERSATIONS_PER_PAGE,
    currentPage * CONVERSATIONS_PER_PAGE
  );

  useEffect(() => {
    setListPage(1);
  }, [searchQuery, filter]);

  const unreadCount = conversations.filter(c => c.unread_count > 0).length;

  const getTimeAgo = (dateString?: string) => {
    if (!dateString) return 'No date';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getUserInitials = (username?: string) => {
    if (!username) return 'U';
    return username.substring(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="card-surface rounded-3xl p-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            Messages
          </div>
          <div className="mt-4 flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <MessageCircle className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground font-display">Message center</h2>
              <p className="text-sm text-muted-foreground">Manage your conversations</p>
            </div>
          </div>
        </div>
        <LoadingState variant="skeleton" count={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card-surface rounded-3xl p-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Messages
        </div>
        <div className="mt-4 flex items-center gap-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <MessageCircle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground font-display">Message center</h2>
            <p className="text-sm text-muted-foreground">
              {conversations.length} conversation{conversations.length !== 1 ? "s" : ""}
              {unreadCount > 0 && ` • ${unreadCount} unread`}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="card-surface">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations, users, or products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
              <TabsList>
                <TabsTrigger value="all">
                  All {conversations.length > 0 && `(${conversations.length})`}
                </TabsTrigger>
                <TabsTrigger value="unread">
                  Unread {unreadCount > 0 && `(${unreadCount})`}
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {/* Conversations List */}
      <div className="space-y-2">
        {error ? (
          <ErrorState
            title="Unable to load conversations"
            message={error}
            onRetry={() => void loadConversations()}
          />
        ) : filteredConversations.length === 0 ? (
          <div className="card-surface rounded-3xl">
            <EmptyState
              icon={MessageCircle}
              title={searchQuery || filter !== 'all' ? 'No conversations found' : 'No conversations yet'}
              description={
                searchQuery || filter !== 'all'
                  ? 'Try adjusting your search or filters.'
                  : isAdmin
                    ? 'Conversations you take part in will appear here.'
                    : "When customers message you about your products, they'll appear here."
              }
            />
          </div>
        ) : (
          pagedConversations.map((conversation) => {
            const isUnread = conversation.unread_count > 0;

            return (
              <Card
                key={conversation.id} 
                className={`card-surface transition-transform duration-fast ease-standard hover:-translate-y-0.5 cursor-pointer border-l-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  isUnread ? 'border-l-primary bg-primary/5' : 'border-l-transparent'
                }`}
                onClick={() => handleViewConversation(conversation.id)}
                role="button"
                tabIndex={0}
                onKeyDown={handleConversationKeyDown(conversation.id)}
              >
                <CardContent className="p-3">
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <Avatar className="w-12 h-12 flex-shrink-0">
                      <AvatarImage src={conversation.other_user?.avatar ?? undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground font-semibold">
                        {getUserInitials(conversation.other_user?.username)}
                      </AvatarFallback>
                    </Avatar>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className={`font-semibold text-foreground truncate ${
                              isUnread ? 'font-bold' : ''
                            }`}>
                              {conversation.other_user?.username || 'Unknown User'}
                            </h3>
                            {isUnread && (
                              <Badge variant="default" className="bg-primary text-primary-foreground text-xs px-2 py-0">
                                {conversation.unread_count}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Package className="w-3.5 h-3.5 flex-shrink-0" />
                            <span className="truncate">
                              {conversation.product?.title || 'Unknown Product'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{getTimeAgo(conversation.last_message?.created_at)}</span>
                          </div>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                              <Button variant="ghost" size="sm" className="h-8 w-8 p-0" aria-label="Conversation actions">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {isUnread && (
                                <DropdownMenuItem onClick={(e) => handleMarkAsRead(conversation.id, e)}>
                                  <CheckCheck className="w-4 h-4 mr-2" />
                                  Mark as read
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={(e) => handleDeleteConversation(conversation.id, e)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      {/* Last Message Preview */}
                      <div className="mt-2">
                        <p className={`text-sm text-muted-foreground line-clamp-2 ${
                          isUnread ? 'font-medium text-foreground' : ''
                        }`}>
                          {conversation.last_message?.content || 'No messages yet'}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewConversation(conversation.id);
                          }}
                          className="text-xs"
                        >
                          <MessageCircle className="w-3.5 h-3.5 mr-1.5" />
                          View Chat
                        </Button>
                        
                        {isUnread && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => handleMarkAsRead(conversation.id, e)}
                            className="text-xs"
                          >
                            <Check className="w-3.5 h-3.5 mr-1.5" />
                            Mark Read
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setListPage(currentPage - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setListPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {/* Quick Stats Footer */}
      {conversations.length > 0 && (
        <Card className="card-surface">
          <CardContent className="p-3">
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                <span>{conversations.length} Total</span>
              </div>
              {unreadCount > 0 && (
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                  <span>{unreadCount} Unread</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/**
 * TODO: investigate Not all code paths return a value. and properly add the message property from the api points.
 */
