import SpotifyAuthActions from './SpotifyAuthActions';
import SpotifyCatalogActions from './SpotifyCatalogActions';
import SpotifyPlayerActions from './SpotifyPlayerActions';

export default class SpotifyActions {
  static invalidateAccessToken( refreshToken: string ) {
    SpotifyAuthActions.invalidateAccessToken( refreshToken );
  }

  static getAccessToken( code: string ) {
    return SpotifyAuthActions.getAccessToken( code );
  }

  static refreshAccessToken( refreshToken: string ) {
    return SpotifyAuthActions.refreshAccessToken( refreshToken );
  }

  static getCurrentUser( token: string ) {
    return SpotifyCatalogActions.getCurrentUser( token );
  }

  static getPlaybackState( token: string ) {
    return SpotifyPlayerActions.getPlaybackState( token );
  }

  static getTopTracksInBrazil( token: string ) {
    return SpotifyCatalogActions.getTopTracksInBrazil( token );
  }

  static getTrackBySearch( token: string, query: string ) {
    return SpotifyCatalogActions.getTrackBySearch( token, query );
  }

  static getQueue( token: string ) {
    return SpotifyPlayerActions.getQueue( token );
  }

  static addTrackToQueue( token: string, trackURI: string ) {
    return SpotifyPlayerActions.addTrackToQueue( token, trackURI );
  }

  static skipTrack( token: string ) {
    return SpotifyPlayerActions.skipTrack( token );
  }
}
