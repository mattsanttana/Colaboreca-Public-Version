import type { ChatReactionDetailsDialogProps } from '../../types/components/Chat';
import '../../styles/chat/ChatReactionDetailsDialog.css';
import React from 'react';
import { FaTimes } from 'react-icons/fa';
import { Image } from 'react-bootstrap';

const ChatReactionDetailsDialog: React.FC<ChatReactionDetailsDialogProps> = ( {
  currentDJId,
  message,
  reactionsByDJ,
  onClose,
  onToggleReaction,
} ) => (
  <div
    className='chat-reaction-details-backdrop'
    onMouseDown={ ( event ) => {
      if ( event.target === event.currentTarget ) {onClose();}
    } }
  >
    <section
      className='chat-reaction-details'
      role='dialog'
      aria-modal='true'
      aria-label='Pessoas que reagiram à mensagem'
    >
      <header className='chat-reaction-details-header'>
        <strong>Reações</strong>
        <button type='button' aria-label='Fechar' onClick={ onClose }>
          <FaTimes />
        </button>
      </header>
      <div className='chat-reaction-details-list'>
        { reactionsByDJ.length === 0 ? (
          <span className='chat-reaction-details-empty'>
            Ainda não há reações.
          </span>
        ) : (
          reactionsByDJ.map( ( { djId, emojis, dj } ) => (
            <div className='chat-reaction-person' key={ djId }>
              { dj?.characterPath ? (
                <Image src={ dj.characterPath } alt='' roundedCircle />
              ) : (
                <span className='chat-reaction-person-avatar'>
                  { ( dj?.djName || 'DJ' ).charAt( 0 ).toUpperCase() }
                </span>
              ) }
              <strong>
                { djId === currentDJId ? 'Você' : dj?.djName || `DJ ${djId}` }
              </strong>
              <div className='chat-reaction-person-emojis'>
                { emojis.map( ( emoji ) =>
                  djId === currentDJId ? (
                    <button
                      key={ emoji }
                      type='button'
                      aria-label={ `Remover sua reação ${emoji}` }
                      title='Remover sua reação'
                      onClick={ () => onToggleReaction( message.id, emoji ) }
                    >
                      { emoji }
                    </button>
                  ) : (
                    <span key={ emoji } aria-label={ emoji }>
                      { emoji }
                    </span>
                  ),
                ) }
              </div>
            </div>
          ) )
        ) }
      </div>
    </section>
  </div>
);

export default ChatReactionDetailsDialog;
