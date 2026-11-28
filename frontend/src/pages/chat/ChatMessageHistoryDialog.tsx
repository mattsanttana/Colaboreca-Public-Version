import type { ChatMessageHistoryDialogProps } from '../../types/components/Chat';
import '../../styles/chat/ChatMessageDialog.css';
import '../../styles/chat/ChatMessageHistoryDialog.css';
import React from 'react';

const ChatMessageHistoryDialog: React.FC<ChatMessageHistoryDialogProps> = ( {
  message,
  onClose,
} ) => (
  <div
    className='chat-message-history-backdrop'
    onMouseDown={ ( event ) => {
      if ( event.target === event.currentTarget ) {onClose();}
    } }
  >
    <section
      className='chat-message-history-dialog'
      role='dialog'
      aria-modal='true'
      aria-labelledby='chat-message-history-title'
    >
      <header>
        <h2 id='chat-message-history-title'>Histórico da mensagem</h2>
        <button type='button' aria-label='Fechar histórico' onClick={ onClose }>
          ×
        </button>
      </header>
      <div className='chat-message-history-content'>
        <div>
          <strong>Mensagem antiga</strong>
          <p>{ message.previousMessage }</p>
        </div>
        <div>
          <strong>Mensagem nova</strong>
          <p>{ message.message }</p>
        </div>
      </div>
    </section>
  </div>
);

export default ChatMessageHistoryDialog;
