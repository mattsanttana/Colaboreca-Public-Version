import type { ChatMessageTimeoutMenuProps } from '../../types/components/Chat';
import '../../styles/chat/ChatMessageTimeoutMenu.css';
import React from 'react';

const TIMEOUT_PRESETS = [
  { label: '5 min', minutes: 5 },
  { label: '10 min', minutes: 10 },
  { label: '30 min', minutes: 30 },
  { label: '1 hora', minutes: 60 },
];

const ChatMessageTimeoutMenu: React.FC<ChatMessageTimeoutMenuProps> = ( {
  type,
  customMinutes,
  onCustomMinutesChange,
  onApply,
} ) => (
  <>
    <strong>
      Timeout pra { type === 'chat' ? 'conversar' : 'tocar' }
    </strong>
    <div className='chat-timeout-presets'>
      { TIMEOUT_PRESETS.map( ( { label, minutes } ) => (
        <button
          key={ label }
          type='button'
          role='menuitem'
          onClick={ () => onApply( minutes ) }
        >
          { label }
        </button>
      ) ) }
    </div>
    <label className='chat-timeout-custom'>
      Personalizado (minutos)
      <input
        type='number'
        min='1'
        max='10080'
        value={ customMinutes }
        onChange={ ( event ) => onCustomMinutesChange( event.target.value ) }
      />
    </label>
    <button
      type='button'
      role='menuitem'
      onClick={ () => onApply( Number( customMinutes ) ) }
    >
      Aplicar tempo personalizado
    </button>
  </>
);

export default ChatMessageTimeoutMenu;
