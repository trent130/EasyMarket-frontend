import { describe, expect, it, vi } from 'vitest';

import {
  buildProductShareUrl,
  contactSeller,
  isViewerSeller,
  shareProduct,
} from '../cardActions';

describe('cardActions', () => {
  describe('isViewerSeller', () => {
    it('matches the same id regardless of string/number representation', () => {
      expect(isViewerSeller(7, 7)).toBe(true);
      expect(isViewerSeller('7', 7)).toBe(true);
      expect(isViewerSeller(7, '7')).toBe(true);
      expect(isViewerSeller('abc-uuid', 'abc-uuid')).toBe(true);
    });

    it('does not match different ids', () => {
      expect(isViewerSeller(7, 8)).toBe(false);
      expect(isViewerSeller('abc-uuid', 'def-uuid')).toBe(false);
    });

    it('is false when either side is unknown', () => {
      expect(isViewerSeller(undefined, 7)).toBe(false);
      expect(isViewerSeller(null, 7)).toBe(false);
      expect(isViewerSeller(7, undefined)).toBe(false);
      expect(isViewerSeller(7, null)).toBe(false);
    });
  });

  describe('buildProductShareUrl', () => {
    it('builds a product url from the origin', () => {
      expect(buildProductShareUrl('https://easymarket.test', 'used-book')).toBe(
        'https://easymarket.test/product/used-book'
      );
    });

    it('does not double the slash when the origin ends with one', () => {
      expect(buildProductShareUrl('https://easymarket.test/', 12)).toBe(
        'https://easymarket.test/product/12'
      );
    });
  });

  describe('shareProduct', () => {
    it('uses the Web Share API when available', async () => {
      const share = vi.fn().mockResolvedValue(undefined);
      const writeText = vi.fn().mockResolvedValue(undefined);

      const result = await shareProduct(
        { title: 'Used book', url: 'https://easymarket.test/product/1' },
        { share, clipboard: { writeText } }
      );

      expect(result).toBe('shared');
      expect(share).toHaveBeenCalledWith({
        title: 'Used book',
        url: 'https://easymarket.test/product/1',
      });
      expect(writeText).not.toHaveBeenCalled();
    });

    it('falls back to the clipboard when Web Share is unavailable', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);

      const result = await shareProduct(
        { title: 'Used book', url: 'https://easymarket.test/product/1' },
        { clipboard: { writeText } }
      );

      expect(result).toBe('copied');
      expect(writeText).toHaveBeenCalledWith('https://easymarket.test/product/1');
    });

    it('treats a dismissed share sheet as a no-op', async () => {
      const abort = Object.assign(new Error('Share cancelled'), { name: 'AbortError' });
      const share = vi.fn().mockRejectedValue(abort);

      const result = await shareProduct(
        { title: 'Used book', url: 'https://easymarket.test/product/1' },
        { share }
      );

      expect(result).toBe('cancelled');
    });

    it('propagates real share errors', async () => {
      const share = vi.fn().mockRejectedValue(new Error('Share failed'));

      await expect(
        shareProduct({ title: 'Used book', url: 'https://easymarket.test/product/1' }, { share })
      ).rejects.toThrow('Share failed');
    });

    it('throws instead of pretending when neither API exists', async () => {
      await expect(
        shareProduct({ title: 'Used book', url: 'https://easymarket.test/product/1' }, {})
      ).rejects.toThrow('Sharing is not available');
    });
  });

  describe('contactSeller', () => {
    it('starts the conversation with the seller account id and product id', async () => {
      const api = {
        startConversation: vi.fn().mockResolvedValue({ id: 42 }),
        sendMessage: vi.fn().mockResolvedValue({ id: 1 }),
      };

      const conversation = await contactSeller(api, {
        sellerUserId: 'seller-uuid',
        productId: 9,
      });

      expect(conversation).toEqual({ id: 42 });
      expect(api.startConversation).toHaveBeenCalledWith('seller-uuid', 9);
      expect(api.sendMessage).not.toHaveBeenCalled();
    });

    it('sends the trimmed message after starting the conversation', async () => {
      const api = {
        startConversation: vi.fn().mockResolvedValue({ id: 42 }),
        sendMessage: vi.fn().mockResolvedValue({ id: 1 }),
      };

      await contactSeller(api, {
        sellerUserId: 'seller-uuid',
        productId: 9,
        message: '  Is this still available?  ',
      });

      expect(api.sendMessage).toHaveBeenCalledWith(42, 'Is this still available?');
    });

    it('propagates API errors so the caller cannot show a fake success', async () => {
      const api = {
        startConversation: vi.fn().mockRejectedValue(new Error('Network down')),
        sendMessage: vi.fn().mockResolvedValue({ id: 1 }),
      };

      await expect(
        contactSeller(api, { sellerUserId: 'seller-uuid', productId: 9, message: 'Hi' })
      ).rejects.toThrow('Network down');
      expect(api.sendMessage).not.toHaveBeenCalled();
    });

    it('refuses to start a conversation without a seller account id', async () => {
      const api = {
        startConversation: vi.fn(),
        sendMessage: vi.fn(),
      };

      await expect(
        contactSeller(api, { sellerUserId: undefined, productId: 9 })
      ).rejects.toThrow('Seller contact is unavailable');
      expect(api.startConversation).not.toHaveBeenCalled();
    });
  });
});
