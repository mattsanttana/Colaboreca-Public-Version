import type { DJ } from '../djs/DJ';
import type { Settings } from '../tracks/Settings';
import type PopupMessageData from '../shared/PopupMessageData';

export type HeaderProps = {
  currentRanking: DJ[];
  dj: DJ | undefined;
  isSlideMenuOpen?: boolean;
  onSettingsChange?: ( settings: Settings ) => void;
  refreshTrackSettings?: () => Promise<void>;
  previousRanking: DJ[];
  queueSettings?: Settings;
  setTrackName: ( name: string ) => void;
  showVotePopup?: boolean;
  token: string;
  toggleMenu?: ( isOpen: boolean ) => void;
  trackId: string | undefined;
  trackName: string;
};

export type MenuProps = {
  currentRanking: DJ[];
  dj: DJ | undefined;
  previousRanking: DJ[];
  trackId: number;
};

export type MessagePopupProps = {
  data: PopupMessageData;
  onHide: () => void;
};
