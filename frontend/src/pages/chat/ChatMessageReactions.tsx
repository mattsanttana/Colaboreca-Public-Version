import type { ChatMessageReactionsProps } from '../../types/components/Chat';
import '../../styles/chat/ChatMessageReactions.css';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageReaction } from '../../types/chat/Chat';
import ChatReactionDetailsDialog from './ChatReactionDetailsDialog';
import ChatReactionPicker from './ChatReactionPicker';

const ChatMessageReactions: React.FC<ChatMessageReactionsProps> = ( {
  message,
  djs,
  currentDJId,
  onToggleReaction,
  onPickerOpenChange,
  isHovered,
  isActionMenuOpen,
  isSentByCurrentDJ,
} ) => {
  const [ reactionPickerMode, setReactionPickerMode ] = useState<
    'closed' | 'quick' | 'full'
  >( 'closed' );
  const [ isReactionDetailsOpen, setIsReactionDetailsOpen ] = useState( false );
  const reactionControlRef = useRef<HTMLDivElement>( null );
  const groupedReactions = useMemo( () => {
    const groups = new Map<string, { count: number; selected: boolean }>();

    ( message.reactions || [] ).forEach( ( reaction: MessageReaction ) => {
      const group = groups.get( reaction.emoji ) || {
        count: 0,
        selected: false,
      };
      group.count += 1;
      group.selected = group.selected || reaction.djId === currentDJId;
      groups.set( reaction.emoji, group );
    } );

    return Array.from( groups.entries() ).sort(
      ( [ , first ], [ , second ] ) => second.count - first.count,
    );
  }, [ currentDJId, message.reactions ] );
  const reactionsByDJ = useMemo( () => {
    const groups = new Map<number, string[]>();
    ( message.reactions || [] ).forEach( ( { djId, emoji } ) => {
      const reactions = groups.get( djId ) || [];
      reactions.push( emoji );
      groups.set( djId, reactions );
    } );

    return Array.from( groups, ( [ djId, emojis ] ) => ( {
      djId,
      emojis,
      dj: djs.find( ( candidate ) => candidate.id === djId ),
    } ) );
  }, [ djs, message.reactions ] );

  useEffect( () => {
    onPickerOpenChange( reactionPickerMode !== 'closed' );
  }, [ onPickerOpenChange, reactionPickerMode ] );

  useEffect( () => {
    if ( !isReactionDetailsOpen ) {return;}

    const handleEscape = ( event: KeyboardEvent ) => {
      if ( event.key === 'Escape' ) {setIsReactionDetailsOpen( false );}
    };
    document.addEventListener( 'keydown', handleEscape );
    return () => document.removeEventListener( 'keydown', handleEscape );
  }, [ isReactionDetailsOpen ] );

  useEffect( () => {
    if ( reactionPickerMode === 'closed' ) {return;}

    const handleOutsidePointerDown = ( event: PointerEvent ) => {
      if (
        event.target instanceof Node &&
        !reactionControlRef.current?.contains( event.target )
      ) {
        setReactionPickerMode( 'closed' );
      }
    };
    const handleEscape = ( event: KeyboardEvent ) => {
      if ( event.key === 'Escape' ) {setReactionPickerMode( 'closed' );}
    };

    document.addEventListener( 'pointerdown', handleOutsidePointerDown );
    document.addEventListener( 'keydown', handleEscape );
    return () => {
      document.removeEventListener( 'pointerdown', handleOutsidePointerDown );
      document.removeEventListener( 'keydown', handleEscape );
    };
  }, [ reactionPickerMode ] );

  return (
    <div className='chat-message-reactions'>
      { groupedReactions.slice( 0, 3 ).map( ( [ emoji, reaction ] ) => (
        <button
          key={ emoji }
          type='button'
          className={ `chat-reaction chat-reaction-details-trigger ${
            reaction.selected ? 'chat-reaction-selected' : ''
          }` }
          aria-label={ `${emoji}, ${reaction.count} reações${
            reaction.selected ? ', sua reação' : ''
          }` }
          aria-haspopup='dialog'
          onClick={ () => setIsReactionDetailsOpen( true ) }
        >
          <span>{ emoji }</span>
          <span>{ reaction.count }</span>
        </button>
      ) ) }
      { groupedReactions.length > 3 && (
        <button
          type='button'
          className='chat-reaction chat-reaction-overflow'
          aria-label={ `Ver todas as reações, ${groupedReactions.length - 3} tipos adicionais` }
          aria-haspopup='dialog'
          onClick={ () => setIsReactionDetailsOpen( true ) }
        >
          ...
        </button>
      ) }
      { isReactionDetailsOpen && (
        <ChatReactionDetailsDialog
          currentDJId={ currentDJId }
          message={ message }
          reactionsByDJ={ reactionsByDJ }
          onClose={ () => setIsReactionDetailsOpen( false ) }
          onToggleReaction={ onToggleReaction }
        />
      ) }
      <ChatReactionPicker
        message={ message }
        currentDJId={ currentDJId }
        mode={ reactionPickerMode }
        isHovered={ isHovered }
        isActionMenuOpen={ isActionMenuOpen }
        isSentByCurrentDJ={ isSentByCurrentDJ }
        controlRef={ reactionControlRef }
        onModeChange={ setReactionPickerMode }
        onToggleReaction={ onToggleReaction }
      />
    </div>
  );
};

export default ChatMessageReactions;
