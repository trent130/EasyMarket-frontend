/**
 * Helpers shared by the product and textbook cards for their Save, Share and
 * Contact actions. Kept free of React so they can be unit tested directly.
 */

export type ViewerId = string | number | null | undefined;
export type SellerUserId = string | number | null | undefined;

/**
 * Whether the viewer is the seller of the listing. CustomUser ids are UUIDs on
 * the backend but may arrive as numbers from older payloads, so compare as
 * strings.
 */
export function isViewerSeller(viewerId: ViewerId, sellerUserId: SellerUserId): boolean {
  if (viewerId === null || viewerId === undefined) return false;
  if (sellerUserId === null || sellerUserId === undefined) return false;
  return String(viewerId) === String(sellerUserId);
}

/** Public product URL used by the Share action. */
export function buildProductShareUrl(origin: string, slugOrId: string | number): string {
  const base = origin.replace(/\/+$/, '');
  return `${base}/product/${slugOrId}`;
}

type ShareNavigator = {
  share?: (data: { title?: string; url: string }) => Promise<void>;
  clipboard?: { writeText?: (text: string) => Promise<void> };
};

export type ShareResult = 'shared' | 'copied' | 'cancelled';

/**
 * Share a product link with the Web Share API, falling back to the clipboard.
 * A dismissed share sheet (AbortError) is a no-op, not a failure. Throws when
 * the browser supports neither API so the caller can show an honest error
 * instead of pretending the link was shared.
 */
export async function shareProduct(
  data: { title: string; url: string },
  nav: ShareNavigator | undefined = typeof navigator === 'undefined' ? undefined : navigator
): Promise<ShareResult> {
  if (typeof nav?.share === 'function') {
    try {
      await nav.share({ title: data.title, url: data.url });
      return 'shared';
    } catch (error) {
      if ((error as { name?: unknown } | null)?.name === 'AbortError') {
        return 'cancelled';
      }
      throw error;
    }
  }
  if (typeof nav?.clipboard?.writeText === 'function') {
    await nav.clipboard.writeText(data.url);
    return 'copied';
  }
  throw new Error('Sharing is not available in this browser.');
}

type MessagingApi = {
  startConversation: (userId: string | number, productId?: number) => Promise<{ id: number }>;
  sendMessage: (conversationId: number, content: string) => Promise<unknown>;
};

/**
 * Start (or reuse) a conversation with the seller and optionally send the first
 * message. Errors from the API propagate: callers must not report success when
 * this throws.
 */
export async function contactSeller(
  api: MessagingApi,
  params: {
    sellerUserId: SellerUserId;
    productId: number;
    message?: string;
  }
): Promise<{ id: number }> {
  if (params.sellerUserId === null || params.sellerUserId === undefined) {
    throw new Error('Seller contact is unavailable for this listing.');
  }

  const conversation = await api.startConversation(params.sellerUserId, params.productId);
  const message = params.message?.trim();
  if (message) {
    await api.sendMessage(conversation.id, message);
  }
  return conversation;
}
