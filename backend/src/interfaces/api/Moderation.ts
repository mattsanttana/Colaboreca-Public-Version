export type TimeoutType = 'chat' | 'queue';

export interface SetModeratorRequest {
  enabled: boolean;
}

export interface TimeoutDJRequest {
  type: TimeoutType;
  durationMs: number;
}

export interface RemoveTimeoutRequest {
  type: TimeoutType;
}
