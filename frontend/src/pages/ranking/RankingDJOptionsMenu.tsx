import type { DJ } from '../../types/djs/DJ';
import '../../styles/ranking/RankingDJOptionsMenu.css';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaCommentDots, FaEllipsisV, FaUser, FaUserSlash } from 'react-icons/fa';
import ChatMessageTimeoutMenu from '../chat/ChatMessageTimeoutMenu';

type RankingDJOptionsMenuProps = {
  actorId: number | undefined;
  actorIsModerator: boolean;
  alwaysVisible?: boolean;
  allowSelfExpel?: boolean;
  showViewProfile?: boolean;
  onExpel: ( dj: DJ ) => void;
  onSetModerator: ( djId: number, enabled: boolean ) => Promise<boolean>;
  onOpenChange?: ( isOpen: boolean ) => void;
  onStartChat: ( djId: number ) => void;
  onTimeout: ( djId: number, type: 'chat' | 'queue', durationMs: number ) => Promise<boolean>;
  onViewProfile: ( djId: number ) => void;
  ownerDJId: number | null;
  targetDJ: DJ;
};

type MenuPosition = {
  top: number;
  left: number;
};

const RankingDJOptionsMenu: React.FC<RankingDJOptionsMenuProps> = ( {
  actorId,
  actorIsModerator,
  alwaysVisible = false,
  allowSelfExpel = false,
  showViewProfile = true,
  onExpel,
  onSetModerator,
  onOpenChange,
  onStartChat,
  onTimeout,
  onViewProfile,
  ownerDJId,
  targetDJ,
} ) => {
  const [ isOpen, setIsOpen ] = useState( false );
  const [ timeoutType, setTimeoutType ] = useState<'chat' | 'queue' | null>( null );
  const [ customMinutes, setCustomMinutes ] = useState( '10' );
  const [ error, setError ] = useState( '' );
  const containerRef = useRef<HTMLDivElement>( null );
  const triggerRef = useRef<HTMLButtonElement>( null );
  const menuRef = useRef<HTMLDivElement>( null );
  const [ menuPosition, setMenuPosition ] = useState<MenuPosition | null>( null );

  const isSelf = targetDJ.id === actorId;
  const isOwner = actorId === ownerDJId;
  const canExpel = ( isOwner && !isSelf ) || ( allowSelfExpel && isSelf );
  const canTimeout =
    !isSelf
    && targetDJ.id !== ownerDJId
    && ( isOwner || ( actorIsModerator && !targetDJ.isModerator ) );
  const canStartChat = actorId !== undefined && !isSelf;
  const canSetModerator =
    !isSelf
    && !targetDJ.isModerator
    && targetDJ.id !== ownerDJId
    && isOwner;

  useEffect( () => {
    if ( !isOpen ) {return;}

    const handleOutsidePointerDown = ( event: PointerEvent ) => {
      if (
        event.target instanceof Node
        && !containerRef.current?.contains( event.target )
        && !menuRef.current?.contains( event.target )
      ) {
        setIsOpen( false );
        onOpenChange?.( false );
        setTimeoutType( null );
        setError( '' );
        setMenuPosition( null );
      }
    };
    const handleEscape = ( event: KeyboardEvent ) => {
      if ( event.key === 'Escape' ) {
        setIsOpen( false );
        onOpenChange?.( false );
        setTimeoutType( null );
        setError( '' );
        setMenuPosition( null );
      }
    };

    document.addEventListener( 'pointerdown', handleOutsidePointerDown );
    document.addEventListener( 'keydown', handleEscape );
    return () => {
      document.removeEventListener( 'pointerdown', handleOutsidePointerDown );
      document.removeEventListener( 'keydown', handleEscape );
    };
  }, [ isOpen, onOpenChange ] );

  useLayoutEffect( () => {
    if ( !isOpen ) {return;}

    const updateMenuPosition = () => {
      const trigger = triggerRef.current;
      const menu = menuRef.current;
      if ( !trigger || !menu ) {return;}

      const triggerRect = trigger.getBoundingClientRect();
      const viewportPadding = 8;
      const gap = 6;
      const spaceAbove = triggerRect.top - viewportPadding - gap;
      const spaceBelow = window.innerHeight - triggerRect.bottom - viewportPadding - gap;
      const menuHeight = menu.scrollHeight;
      const fitsAbove = menuHeight <= spaceAbove;
      const fitsBelow = menuHeight <= spaceBelow;
      const openAbove = fitsAbove && ( !fitsBelow || spaceAbove >= spaceBelow );
      const menuWidth = menu.offsetWidth;
      const left = Math.min(
        Math.max( viewportPadding, triggerRect.right - menuWidth ),
        window.innerWidth - menuWidth - viewportPadding,
      );
      const preferredTop = openAbove
        ? triggerRect.top - gap - menuHeight
        : triggerRect.bottom + gap;
      const maxTop = Math.max( viewportPadding, window.innerHeight - menuHeight - viewportPadding );
      const top = Math.min( Math.max( preferredTop, viewportPadding ), maxTop );

      setMenuPosition( { top, left } );
    };

    updateMenuPosition();
    window.addEventListener( 'resize', updateMenuPosition );
    window.addEventListener( 'scroll', updateMenuPosition, true );
    return () => {
      window.removeEventListener( 'resize', updateMenuPosition );
      window.removeEventListener( 'scroll', updateMenuPosition, true );
    };
  }, [ isOpen, timeoutType, error ] );

  const applyTimeout = async ( minutes: number ) => {
    if ( !timeoutType ) {return;}
    if ( !Number.isFinite( minutes ) || minutes < 1 || minutes > 10080 ) {
      setError( 'Informe um tempo entre 1 minuto e 7 dias.' );
      return;
    }

    if ( await onTimeout( targetDJ.id, timeoutType, minutes * 60_000 ) ) {
      setIsOpen( false );
      onOpenChange?.( false );
      setTimeoutType( null );
      setError( '' );
      setMenuPosition( null );
    } else {
      setError( 'Não foi possível aplicar o timeout.' );
    }
  };

  const setModerator = async () => {
    if ( await onSetModerator( targetDJ.id, true ) ) {
      startAction( () => undefined );
    } else {
      setError( 'Não foi possível tornar o DJ moderador.' );
    }
  };

  const startAction = ( action: () => void ) => {
    action();
    setIsOpen( false );
    onOpenChange?.( false );
    setTimeoutType( null );
    setError( '' );
    setMenuPosition( null );
  };

  return (
    <div
      className={ `ranking-dj-options ${ alwaysVisible ? 'ranking-dj-options-always-visible' : '' }` }
      ref={ containerRef }
      onClick={ event => event.stopPropagation() }
    >
      <button
        type='button'
        className='ranking-dj-options-trigger'
        ref={ triggerRef }
        aria-label={ `Opções para ${ targetDJ.djName }` }
        aria-expanded={ isOpen }
        title='Opções do DJ'
        onClick={ () => {
          const nextOpenState = !isOpen;
          setIsOpen( nextOpenState );
          onOpenChange?.( nextOpenState );
          setTimeoutType( null );
          setError( '' );
          setMenuPosition( null );
        } }
      >
        <FaEllipsisV aria-hidden='true' />
      </button>
      { isOpen && createPortal(
        <div
          className='ranking-dj-options-menu'
          ref={ menuRef }
          role='menu'
          style={ {
            top: menuPosition?.top ?? 0,
            left: menuPosition?.left ?? 0,
            visibility: menuPosition ? 'visible' : 'hidden',
          } }
          onClick={ event => event.stopPropagation() }
        >
          { timeoutType ? (
            <>
              <button
                type='button'
                className='ranking-dj-options-back'
                role='menuitem'
                onClick={ () => {
                  setTimeoutType( null );
                  setError( '' );
                } }
              >
                Voltar às opções
              </button>
              <ChatMessageTimeoutMenu
                type={ timeoutType }
                customMinutes={ customMinutes }
                onCustomMinutesChange={ setCustomMinutes }
                onApply={ minutes => void applyTimeout( minutes ) }
              />
            </>
          ) : (
            <>
              { showViewProfile && (
                <button
                  type='button'
                  role='menuitem'
                  onClick={ () => startAction( () => onViewProfile( targetDJ.id ) ) }
                >
                  <FaUser aria-hidden='true' />
                  Ver perfil
                </button>
              ) }
              { canStartChat && (
                <button
                  type='button'
                  role='menuitem'
                  onClick={ () => startAction( () => onStartChat( targetDJ.id ) ) }
                >
                  <FaCommentDots aria-hidden='true' />
                  Iniciar um papinho
                </button>
              ) }
              { canSetModerator && (
                <button
                  type='button'
                  role='menuitem'
                  onClick={ () => void setModerator() }
                >
                  Tornar moderador
                </button>
              ) }
              { canTimeout && (
                <>
                  <button
                    type='button'
                    role='menuitem'
                    onClick={ () => setTimeoutType( 'queue' ) }
                  >
                    Timeout para tocar
                  </button>
                  <button
                    type='button'
                    role='menuitem'
                    onClick={ () => setTimeoutType( 'chat' ) }
                  >
                    Timeout do chat
                  </button>
                </>
              ) }
              { canExpel && (
                <button
                  type='button'
                  className='ranking-dj-options-danger'
                  role='menuitem'
                  onClick={ () => startAction( () => onExpel( targetDJ ) ) }
                >
                  <FaUserSlash aria-hidden='true' />
                  { allowSelfExpel && isSelf ? 'Excluir DJ' : 'Expulsar DJ' }
                </button>
              ) }
            </>
          ) }
          { error && <span className='ranking-dj-options-error' role='alert'>{ error }</span> }
        </div>,
        document.body,
      ) }
    </div>
  );
};

export default RankingDJOptionsMenu;
