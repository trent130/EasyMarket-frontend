/**
 * Shapes returned by chat.serializers.
 *
 * `ConversationSerializer` can return null for `other_user`, `last_message`
 * and `product` (e.g. a conversation without messages or a product).
 */

export interface ChatParticipant {
  id: number;
  username: string;
  avatar?: string | null;
}

export interface Message {
  id: number;
  sender: ChatParticipant;
  content: string;
  created_at: string;
  read: boolean;
}

export interface ConversationProduct {
  id: number;
  title: string;
  price: number;
  image?: string | null;
}

export interface Conversation {
  id: number;
  other_user: ChatParticipant | null;
  last_message: Message | null;
  unread_count: number;
  product: ConversationProduct | null;
  created_at: string;
  updated_at: string;
}
