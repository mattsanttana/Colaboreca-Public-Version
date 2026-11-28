const socketRooms = {
  track: ( trackId: number ) => `track:${trackId}`,
  djPlayback: ( trackId: number, djId: number ) => `track:${trackId}:dj:${djId}`,
  generalChat: ( trackId: number ) => `chat:${trackId}:general`,
  directChat: ( trackId: number, djId: number ) => `chat:${trackId}:dj:${djId}`,
};

export default socketRooms;
