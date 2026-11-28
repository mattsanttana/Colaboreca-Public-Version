import type { ChatReactionPickerProps } from '../../types/components/Chat';
import '../../styles/chat/ChatEmojiPicker.css';
import '../../styles/chat/ChatReactionPicker.css';
import React from 'react';
import { FaPlus, FaSmile } from 'react-icons/fa';

const EmojiPicker = React.lazy( () => import( 'emoji-picker-react' ) );
const loadPortugueseEmojiData = () =>
  import( 'emoji-picker-react/data/emojis-pt' );

const quickReactions = [
  { emoji: '❤️', label: 'Amei' },
  { emoji: '😂', label: 'Hahaha' },
  { emoji: '😮', label: 'Uau' },
  { emoji: '😢', label: 'Triste' },
  { emoji: '😡', label: 'Grrr' },
  { emoji: '👍', label: 'Like' },
];

const ChatReactionPicker: React.FC<ChatReactionPickerProps> = ( {
  message,
  currentDJId,
  mode,
  isHovered,
  isActionMenuOpen,
  isSentByCurrentDJ,
  controlRef,
  onModeChange,
  onToggleReaction,
} ) => {
  const toggleReaction = ( emoji: string ) => {
    const alreadyReacted = ( message.reactions || [] ).some(
      ( reaction ) =>
        reaction.djId === currentDJId && reaction.emoji === emoji,
    );
    if ( alreadyReacted ) {return;}

    onToggleReaction( message.id, emoji );
    onModeChange( 'closed' );
  };

  return (
    <div
      className={ `chat-reaction-control ${
        isSentByCurrentDJ ? 'chat-reaction-control-sent' : ''
      }` }
      ref={ controlRef }
    >
      { mode === 'quick' && (
        <div className='chat-quick-reactions' aria-label='Reações rápidas'>
          { quickReactions.map( ( { emoji, label } ) => {
            const selected = ( message.reactions || [] ).some(
              ( reaction ) =>
                reaction.emoji === emoji && reaction.djId === currentDJId,
            );

            return (
              <button
                key={ emoji }
                type='button'
                className={ `chat-quick-reaction ${
                  selected ? 'chat-reaction-selected' : ''
                }` }
                aria-label={ `Reagir com ${label}` }
                aria-pressed={ selected }
                title={ label }
                onClick={ () => toggleReaction( emoji ) }
              >
                { emoji }
              </button>
            );
          } ) }
          <button
            type='button'
            className='chat-quick-reaction chat-quick-reaction-more'
            aria-label='Ver todos os emojis'
            title='Ver todos os emojis'
            onClick={ () => onModeChange( 'full' ) }
          >
            <FaPlus />
          </button>
        </div>
      ) }
      { mode === 'full' && (
        <React.Suspense
          fallback={
            <div className='chat-emoji-loading' role='status'>
              Carregando emojis...
            </div>
          }
        >
          <EmojiPicker
            className='chat-emoji-picker chat-reaction-emoji-picker'
            aria-label='Escolher reação'
            theme='dark'
            emojiStyle='native'
            width='min(300px, calc(100vw - 32px))'
            height={ 360 }
            lazyLoadEmojis
            emojiData={ loadPortugueseEmojiData }
            onEmojiClick={ ( { emoji } ) => toggleReaction( emoji ) }
            labels={ {
              searchPlaceholder: 'Buscar emoji',
              searchLabel: 'Buscar emojis',
              searchClear: 'Limpar busca',
              searchResultsNone: 'Nenhum emoji encontrado',
              searchResultsOne: '1 emoji encontrado',
              searchResultsMany: '%n emojis encontrados',
              categoryNavigation: 'Categorias de emoji',
              reactions: 'Reações',
              expandReactions: 'Ver todos os emojis',
              loading: 'Carregando emojis',
              loadingError: 'Não foi possível carregar os emojis',
              retryLoading: 'Tentar novamente',
              skinToneNeutral: 'Tom de pele padrão',
              skinToneLight: 'Tom de pele claro',
              skinToneMediumLight: 'Tom de pele médio-claro',
              skinToneMedium: 'Tom de pele médio',
              skinToneMediumDark: 'Tom de pele médio-escuro',
              skinToneDark: 'Tom de pele escuro',
            } }
          />
        </React.Suspense>
      ) }
      { ( isHovered || isActionMenuOpen || mode !== 'closed' ) && (
        <button
          type='button'
          className='chat-reaction-add'
          aria-label='Adicionar reação'
          aria-haspopup='dialog'
          aria-expanded={ mode !== 'closed' }
          onClick={ () =>
            onModeChange( ( currentMode ) =>
              currentMode === 'closed' ? 'quick' : 'closed',
            )
          }
        >
          <FaSmile />
        </button>
      ) }
    </div>
  );
};

export default ChatReactionPicker;
