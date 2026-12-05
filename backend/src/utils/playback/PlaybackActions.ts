import { SpotifyQueue } from '../../interfaces/spotify_response/SpotifyResponse';
import { IDJ } from '../../interfaces/djs/IDJ';
import { IMusic, IMusicWithDJAndVotes } from '../../interfaces/musics/IMusic';
import {
  CurrentMusicDJData,
  PlayedMusicSummary,
  QueueTrack,
  VoteCounts,
} from '../../interfaces/playback/Playback';

// Classe util para manipular ações de playback
export default class PlaybackActions {
  // Método para pegar a fila completa
  static getQueue( spotifyQueue: SpotifyQueue, colaborecaQueue: IMusic[], djs: IDJ[], trackName: string, ownerDjId: number | null ): QueueTrack[] {
    const processedURIs = new Set<string>(); // Set para armazenar as URIs que já foram processadas

    // Mapear a fila do Spotify e adicionar informações do DJ
    const completeQueue = spotifyQueue.queue.map( ( spotifyTrack ) => {
      // Adicionar informações da música
      const responseTrack = {
        id: spotifyTrack.id,
        cover: spotifyTrack.album?.images?.[0]?.url ?? '',
        musicName: spotifyTrack.name,
        artists: spotifyTrack.artists.map( ( artist ) => artist.name ).join( ', ' ),
      };

      // Buscar a música correspondente na fila do Colaboreca
      const correspondingColaborecaTrack = colaborecaQueue.find(
        ( colaborecaTrack ) => colaborecaTrack.musicURI === spotifyTrack.uri,
      );

      // Se encontrar correspondência e a música ainda não tiver sido processada
      if ( correspondingColaborecaTrack && correspondingColaborecaTrack.pointsApllied === false && !processedURIs.has( spotifyTrack.uri ) ) {
        // Marcar a URI como processada
        processedURIs.add( spotifyTrack.uri );

        // Se encontrar correspondência, adicionar informações do DJ
        return {
          djId: correspondingColaborecaTrack.djId,
          addedBy: djs.find( ( dj ) => dj.id === correspondingColaborecaTrack.djId )?.djName,
          characterPath: djs.find( ( dj ) => dj.id === correspondingColaborecaTrack.djId )?.characterPath,
          ...responseTrack,
        };
      } else {
        // Caso contrário, a música foi adicionada pelo próprio aplicativo
        const ownerDJ = djs.find( ( dj: IDJ ) => dj.id === ownerDjId );

        return {
          djId: ownerDJ?.id,
          addedBy: ownerDJ?.djName,
          characterPath: ownerDJ?.characterPath ?? null,
          ...responseTrack,
        };
      }
    } );

    return completeQueue; // Retornar a fila completa
  }

  // Método separar as músicas tocadas e não tocadas
  static wasPlayed( musicsAddedByDJ: IMusicWithDJAndVotes[] ): PlayedMusicSummary[] {
    // Mapear a fila do Colaboreca e adicionar informações do DJ
    const completeQueue = musicsAddedByDJ.map( ( colaborecaTrack ) => {
      const trackWasPlayed = colaborecaTrack.pointsApllied; // Verificar se a música foi tocada
      const voteCounts = colaborecaTrack.votes.reduce<VoteCounts>( ( counts, vote ) => {
        counts[vote.vote] += 1;
        return counts;
      }, {
        very_good: 0,
        good: 0,
        normal: 0,
        bad: 0,
        very_bad: 0,
      } );

      return {
        id: colaborecaTrack.id,
        cover: colaborecaTrack.cover,
        name: colaborecaTrack.name,
        artists: colaborecaTrack.artists,
        wasPlayed: trackWasPlayed,
        voteCounts,
      };
    } );

    return completeQueue; // Retornar a fila completa
  }

  // Método para pegar o DJ que adicionu a música que está sendo reproduzida no momento
  static getDJAddedCurrentMusic( spotifyQueue: SpotifyQueue, colaborecaQueue: IMusic[], djs: IDJ[], ownerDjId: number | null ): CurrentMusicDJData {
    const currentMusic = spotifyQueue.currently_playing; // Buscar a música que está tocando no momento
    const colaborecaQueueNotPlayed = colaborecaQueue.filter( ( colaborecaTrack ) => colaborecaTrack.pointsApllied === false ); // Filtrar a fila do Colaboreca pelas músicas que ainda não foram tocadas

    // Buscar a música que está tocando no momento na fila do Colaboreca
    const colaborecaMusic = colaborecaQueueNotPlayed.find(
      ( colaborecaTrack ) => colaborecaTrack.musicURI === currentMusic?.uri,
    );

    let addedBy; // Variável para armazenar quem adicionou a música
    let characterPath; // Variável para armazenar o caminho do personagem
    let addedByApp = false; // Variável para armazenar se a música foi adicionada pelo aplicativo

    // Se encontrar a música que está tocando no momento na fila do Colaboreca
    if ( colaborecaMusic ) {
      addedBy = djs.find( ( dj ) => dj.id === colaborecaMusic.djId )?.djName; // Definir o nome do DJ que adicionou a música
      characterPath = djs.find( ( dj ) => dj.id === colaborecaMusic.djId )?.characterPath; // Definir o caminho do personagem
    } else {
      // Caso contrário, a música foi adicionada pelo próprio aplicativo
      const ownerDJ = djs.find( ( dj: IDJ ) => dj.id === ownerDjId );
      addedBy = ownerDJ?.djName;
      characterPath = ownerDJ?.characterPath ?? null;
      addedByApp = true; // Definir que a música foi adicionada pelo aplicativo
    }

    // Retornar a música com a informação do DJ que a adicionou
    return {
      musicId: colaborecaMusic?.id,
      cover: currentMusic?.album?.images?.[0]?.url,
      musicName: currentMusic?.name,
      artists: currentMusic?.artists.map( ( artist ) => artist.name ),
      djId: colaborecaMusic?.djId,
      addedBy,
      characterPath,
      addedByApp,
      spotifyQueue,
    };
  }
}
