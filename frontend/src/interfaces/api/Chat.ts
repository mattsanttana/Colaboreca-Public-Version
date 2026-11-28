export interface ToggleMessageReactionResponse {
  active: boolean;
  djId: number;
  createdAt?: string | Date | null;
}

export interface EditMessageResponse {
  messageId: number;
  message: string;
  previousMessage: string | null;
  editedAt: string | Date | null;
}
