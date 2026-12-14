"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft, MessageCircle, Package, Send } from "lucide-react";
import { toast } from "sonner";
import type { Conversation, Message } from "@/types/message";
import { messagesApi } from "@/services/api/messages";
import { useAuth } from "@/contexts/AuthContext";
import { LoadingState } from "@/components/LoadingState";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Textarea } from "@/components/ui/textarea";

const getInitials = (username?: string) =>
  username ? username.substring(0, 2).toUpperCase() : "U";

const formatTimestamp = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : format(date, "MMM d, HH:mm");
};

export default function ConversationPage() {
  const params = useParams<{ id: string }>();
  const conversationId = Number(params?.id);
  const { user } = useAuth();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadConversation = useCallback(async () => {
    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      setError("Invalid conversation id.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [conversationData, messagesData] = await Promise.all([
        messagesApi.getConversation(conversationId),
        messagesApi.getMessages(conversationId),
      ]);
      setConversation(conversationData);
      setMessages(messagesData);

      // Clearing the unread marker must not block reading the conversation.
      try {
        await messagesApi.markAsRead(conversationId);
      } catch {
        // best effort: the list page can still mark it read later
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load conversation.");
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    void loadConversation();
  }, [loadConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const handleSend = async () => {
    const content = draft.trim();
    if (!content || sending) return;

    setSending(true);
    try {
      const sent = await messagesApi.sendMessage(conversationId, content);
      setMessages((prev) => [...prev, sent]);
      setDraft("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const isOwnMessage = (message: Message) =>
    user != null && String(message.sender?.id) === String(user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2 self-start text-muted-foreground">
          <Link href="/dashboard/messages">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back to messages
          </Link>
        </Button>
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={conversation?.other_user?.avatar ?? undefined} />
            <AvatarFallback className="bg-primary font-semibold text-primary-foreground">
              {getInitials(conversation?.other_user?.username)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">
              {conversation?.other_user?.username ?? "Conversation"}
            </h1>
            <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-muted-foreground">
              <Package className="h-3.5 w-3.5 shrink-0" />
              {conversation?.product?.title ?? "No product attached"}
            </p>
          </div>
        </div>
      </div>

      <Card className="card-surface">
        <CardContent className="flex min-h-[50dvh] flex-col p-4">
          {loading ? (
            <div className="flex flex-1 items-center justify-center py-12">
              <LoadingState variant="skeleton" count={4} />
            </div>
          ) : error ? (
            <div className="flex flex-1 items-center justify-center py-12">
              <ErrorState
                title="Could not load conversation"
                message={error}
                onRetry={() => void loadConversation()}
              />
            </div>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {messages.length === 0 ? (
                  <EmptyState
                    icon={MessageCircle}
                    title="No messages yet"
                    description="Say hello to start the conversation."
                  />
                ) : (
                  messages.map((message) => {
                    const own = isOwnMessage(message);
                    return (
                      <div
                        key={message.id}
                        className={`flex ${own ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                            own
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-foreground"
                          }`}
                        >
                          {!own && (
                            <p className="mb-1 text-xs font-semibold opacity-80">
                              {message.sender?.username}
                            </p>
                          )}
                          <p className="whitespace-pre-wrap break-words">{message.content}</p>
                          <p
                            className={`mt-1 text-right font-mono text-[10px] ${
                              own ? "text-primary-foreground/70" : "text-muted-foreground"
                            }`}
                          >
                            {formatTimestamp(message.created_at)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              <div className="mt-4 border-t border-border pt-4">
                <Textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleSend();
                    }
                  }}
                  placeholder="Write a message… (Enter to send, Shift+Enter for a new line)"
                  className="min-h-[80px] resize-none"
                  disabled={sending}
                />
                <div className="mt-2 flex items-center justify-end">
                  <Button onClick={() => void handleSend()} disabled={sending || !draft.trim()}>
                    <Send className="mr-1.5 h-4 w-4" />
                    {sending ? "Sending…" : "Send"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
