import type React from 'react';
import type Slider from 'react-slick';
import type { Music } from '../spotify/SpotifySearchResponse';
import type { TQueue } from '../queue/TQueue';
import type { PlayingNow } from '../playback/PlayingNow';

export type AddMusicConfirmationPopupProps = {
  onHide: () => void;
  handleConfirm: () => void;
  isAddingTrack: boolean;
  selectedMusic: Music | null;
  show: boolean;
};

export type AddMusicToQueueProps = {
  token: string;
};

export type AddTrackGridProps = {
  handleClick: ( track: Music ) => void;
  isDebouncing: boolean;
  memoizedSearchResults: Music[];
  memoizedTopTracksInBrazil: Music[];
  queueOpen: boolean;
};

export type QueueProps = {
  token: string;
};

export type QueueCarouselProps = {
  currentTrackIndex: number;
  queue: TQueue[];
  setCurrentTrackIndex: ( current: number ) => void;
  sliderRef: React.RefObject<Slider>;
};

export type QueueListProps = {
  currentTrackIndex: number;
  queue: TQueue[];
  setCurrentTrackIndex: ( index: number ) => void;
  sliderRef: React.RefObject<Slider | null>;
  trackId: number | undefined;
  trackRefs: React.MutableRefObject<( HTMLElement | null )[]>;
};

export type QueuePreviewProps = {
  previewQueue: TQueue[];
  isLoading: boolean;
  trackId: string | undefined;
  playingNow: PlayingNow | null;
};
