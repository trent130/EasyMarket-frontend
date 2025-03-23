// export interface Message {
//     id: string;
//     productId: string;
//     content: string;
//     sender: string;
//     timestamp: Date;
//   }

export interface Message {
  id: string;
  sender: {
    id: number;
    username: string;
    avatar?: string;
  };
  recipient: {
    id: number;
    username: string;
    avatar?: string;
  };
  content: string;
  created_at: string;
  read: boolean;
  product?: {
    id: number;
    title: string;
    price: number;
    image?: string;
  };
}

export interface Conversation {
  id: number;
  other_user: {
    id: number;
    username: string;
    avatar?: string;
  };
  last_message: Message;
  unread_count: number;
  product?: {
    id: number;
    title: string;
    price: number;
    image?: string;
  };
}