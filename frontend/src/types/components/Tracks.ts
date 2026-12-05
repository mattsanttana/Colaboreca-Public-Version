import type React from 'react';
import type { DJPlayingNow } from '../djs/DJ';
import type { PlayingNow } from '../playback/PlayingNow';
import type { Settings } from '../tracks/Settings';
import type { VoteCounts } from '../votes/Vote';

export type CreateTrackProps = {
  code: string;
  token: string;
};

export type CreateTrackFormProps = {
  buttonDisabled: boolean;
  characterPath: string;
  djName: string;
  isSubmitting: boolean;
  onCharacterChange: ( characterPath: string ) => void;
  onDJNameChange: ( event: React.ChangeEvent<HTMLInputElement> ) => void;
  onKeyDown: ( event: React.KeyboardEvent<HTMLInputElement> ) => void;
  onOpenTrackSettings: () => void;
  onSubmit: () => void;
  onTrackNameChange: ( event: React.ChangeEvent<HTMLInputElement> ) => void;
  trackName: string;
};

export type EditTrackNamePopupProps = {
  onTrackNameChange: ( name: string ) => void;
  onHide: ( show: boolean ) => void;
  show: boolean;
  trackName: string;
};

export type EnterTrackProps = {
  token: string;
  onHide?: () => void;
  show?: boolean;
};

export type PlaybackStateProps = {
  djPlayingNow: DJPlayingNow | null;
  playingNow: PlayingNow | null;
  isTrackOwner: boolean;
  trackName: string;
  votes: VoteCounts;
  cardVisible: boolean;
  displayVoteCounts?: VoteCounts;
};

export type ShareTrackOptionsProps = {
  onHide: () => void;
  show: boolean;
  trackId: string;
};

export type ShareTrackPopupProps = {
  onHide: () => void;
  show: boolean;
  trackId: string | undefined;
};

export type TrackProps = {
  token: string;
};

export type TrackSettingsPopupProps = {
  allowDeleteTrack?: boolean;
  allowEditTrackName?: boolean;
  onHide: ( show: boolean ) => void;
  onSettingsChange?: ( settings: Settings ) => void;
  queueSettings?: Settings;
  setTrackName?: ( name: string ) => void;
  show: boolean;
  token: string;
  trackName: string;
};

export type NumberStepperProps = {
  ariaLabel: string;
  max: number;
  min: number;
  onChange: ( value: number ) => void;
  value: number;
};
