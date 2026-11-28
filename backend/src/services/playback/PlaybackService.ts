import { Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import MusicModel from '../../models/tracks/MusicModel';
import TrackModel from '../../models/tracks/TrackModel';
import PlaybackQueryService from './PlaybackQueryService';
import PlaybackQueueService from './PlaybackQueueService';

export default class PlaybackService {
  private readonly queryService: PlaybackQueryService;

  private readonly queueService: PlaybackQueueService;

  constructor(
    musicModel: MusicModel = new MusicModel(),
    sequelize: Sequelize = new Sequelize( config ),
    trackModel: TrackModel = new TrackModel(),
  ) {
    this.queryService = new PlaybackQueryService( musicModel, trackModel );
    this.queueService = new PlaybackQueueService( musicModel, sequelize, trackModel );
  }

  findPlaybackState( trackId: number ) {
    return this.queryService.findPlaybackState( trackId );
  }

  findTopTracksInBrazil( trackId: number ) {
    return this.queryService.findTopTracksInBrazil( trackId );
  }

  findTrackBySearch( trackId: number, search: string ) {
    return this.queryService.findTrackBySearch( trackId, search );
  }

  findQueue( trackId: number ) {
    return this.queryService.findQueue( trackId );
  }

  findSpotifyQueue( trackId: number ) {
    return this.queryService.findSpotifyQueue( trackId );
  }

  findAddedMusicsByDJ( djId: number, trackId: number ) {
    return this.queryService.findAddedMusicsByDJ( djId, trackId );
  }

  findDJAddedCurrentMusic( trackId: number ) {
    return this.queryService.findDJAddedCurrentMusic( trackId );
  }

  addTrackToQueue(
    trackId: number,
    musicData: { cover: string, name: string, artists: string, musicURI: string },
    authorization: string,
  ) {
    return this.queueService.addTrackToQueue( trackId, musicData, authorization );
  }
}
