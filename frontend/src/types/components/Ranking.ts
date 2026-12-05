import type { DJ } from '../djs/DJ';

export type PodiumProps = {
  dj?: DJ;
  djs: DJ[];
  featured?: boolean;
  preview?: boolean;
  trackName: string;
};

export type RankingProps = {
  token: string;
};

export type RankingChangePopupProps = {
  currentRanking: DJ[];
  dj: DJ | undefined;
  ownerDJId: number | null;
  onHide: () => void;
  previousRanking: DJ[];
  show: boolean;
  trackName: string;
  trackToken: string;
};

export type RankingTableProps = {
  currentRanking: DJ[];
  dj?: DJ;
  ownerDJId: number | null;
  previousRanking: DJ[];
  trackToken?: string;
};
