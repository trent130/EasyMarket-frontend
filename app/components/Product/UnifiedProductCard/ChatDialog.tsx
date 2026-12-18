import { Button } from "../../ui/button";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Typography,
} from '@mui/material';
import type { ProductCardModel } from './useProductCard';

interface ChatDialogProps {
  productTitle?: string;
  model: ProductCardModel;
}

export function ChatDialog({ productTitle, model }: ChatDialogProps) {
  const {
    showChat,
    setShowChat,
    message,
    setMessage,
    sendingMessage,
    canContactSeller,
    viewerIsSeller,
    handleSendMessage,
  } = model;

  return (
    <Dialog open={showChat} onClose={() => setShowChat(false)} maxWidth="sm" fullWidth>
      <DialogTitle>Contact Seller</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Your message"
          fullWidth
          multiline
          rows={4}
          variant="outlined"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={`Hi, I'm interested in your ${productTitle}...`}
        />
        {!canContactSeller && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {viewerIsSeller
              ? 'This is your own listing, so you cannot message yourself.'
              : 'Seller contact is unavailable for this listing.'}
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowChat(false)} variant="outline">
          Cancel
        </Button>
        <Button onClick={handleSendMessage} disabled={!message.trim() || sendingMessage || !canContactSeller}>
          {sendingMessage ? 'Sending…' : 'Send Message'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
