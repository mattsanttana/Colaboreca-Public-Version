import type React from 'react';
import type { DJ, DJPlayingNow } from '../djs/DJ';
import type { DJMusic } from '../spotify/SpotifySearchResponse';
import type { PlayingNow } from '../playback/PlayingNow';
import type { voteValues } from '../votes/Vote';
import type PopupMessageData from '../shared/PopupMessageData';

export type AddedMusicsByDJProps = {
  addedMusics: DJMusic[];
};

export type CharactersSelectPopupProps = {
  onHide: () => void;
  setCharacterPath: ( characterPath: string ) => void;
  setShowCharacterPopup: ( show: boolean ) => void;
  show: boolean;
};

export type CreateDJProps = {
  token: string;
};

export type DJCreationFieldsProps = {
  characterPath: string;
  djName: string;
  onCharacterChange: ( characterPath: string ) => void;
  onDJNameChange: ( event: React.ChangeEvent<HTMLInputElement> ) => void;
  onKeyDown: ( event: React.KeyboardEvent<HTMLInputElement> ) => void;
  trackName?: string;
};

export type DJProfileProps = {
  token: string;
};

export type DJProfileMiniProps = {
  currentRanking: DJ[];
  dj: DJ | undefined;
  onEdit?: () => void;
  previousRanking: DJ[];
  showEditButton?: boolean;
};

export type DJTableProps = {
  djPlayingNow: DJPlayingNow | null;
  playingNow: PlayingNow | null;
  showAddedByandTrackName?: boolean;
  trackName?: string;
};

export type DJVoteRadarProps = {
  addedMusics: DJMusic[];
};

export type VoteCategory = voteValues;

export type DeleteDJConfirmationPopupProps = {
  dj: DJ | undefined;
  ownerDjId: number | null;
  token: string;
  onHide: () => void;
  setPopupMessageData: ( data: PopupMessageData ) => void;
  show: boolean;
};

export type EditOrDeleteDJPopupProps = {
  dj: DJ | undefined;
  token: string;
  editedCharacterPath: string;
  setEditedCharacterPath: ( characterPath: string ) => void;
  setShow: ( show: boolean ) => void;
  setPopupMessageData: ( data: PopupMessageData ) => void;
  setShowCharacterPopup: ( show: boolean ) => void;
  setShowDeleteConfirmation: ( show: boolean ) => void;
  show: boolean;
};

export type ExpelDJConfirmationPopupProps = {
  show: boolean;
  onHide: () => void;
  confirmExpelDJ: () => void;
};

export type VotePopupProps = {
  djPlayingNow: DJPlayingNow | null;
  onHide: () => void;
  playingNow: PlayingNow | null;
  show: boolean;
  token: string;
};

export type VoteThermometerProps = {
  vote: number;
  setVote: ( value: number ) => void;
};
