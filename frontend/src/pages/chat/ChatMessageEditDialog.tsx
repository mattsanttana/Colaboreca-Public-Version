import type { ChatMessageEditDialogProps } from '../../types/components/Chat';
import '../../styles/chat/ChatMessageDialog.css';
import '../../styles/chat/ChatMessageEditDialog.css';
import React from 'react';

const ChatMessageEditDialog: React.FC<ChatMessageEditDialogProps> = ( {
  draft,
  error,
  isSaving,
  onCancel,
  onDraftChange,
  onSave,
} ) => (
  <div
    className='chat-edit-message-backdrop'
    onMouseDown={ ( event ) => {
      if ( event.target === event.currentTarget && !isSaving ) {onCancel();}
    } }
  >
    <section
      className='chat-edit-message-dialog'
      role='dialog'
      aria-modal='true'
      aria-labelledby='chat-edit-message-title'
    >
      <h2 id='chat-edit-message-title'>Editar mensagem</h2>
      <textarea
        aria-label='Texto da mensagem'
        value={ draft }
        onChange={ ( event ) => onDraftChange( event.target.value ) }
        autoFocus
      />
      { error && <span role='alert'>{ error }</span> }
      <div className='chat-edit-message-buttons'>
        <button type='button' disabled={ isSaving } onClick={ onCancel }>
          Cancelar
        </button>
        <button type='button' disabled={ isSaving } onClick={ onSave }>
          { isSaving ? 'Salvando...' : 'Salvar' }
        </button>
      </div>
    </section>
  </div>
);

export default ChatMessageEditDialog;
