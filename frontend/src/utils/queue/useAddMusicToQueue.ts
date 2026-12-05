import { useState, useEffect, useMemo } from 'react';
import usePlayback from '../playback/usePlayback';
import { Music } from '../../types/spotify/SpotifySearchResponse';
import PopupMessageData from '../../types/shared/PopupMessageData';
import { useParams } from 'react-router-dom';

const useAddMusicToQueue = (
  search: string, djToken: string, setPopupMessageData: ( data: PopupMessageData ) => void,
) => {
  const { trackId } = useParams(); // Pega o ID da pista da URL
  const [ debouncedSearch, setDebouncedSearch ] = useState<string>( '' );
  const [ isDebouncing, setIsDebouncing ] = useState( false );
  const [ isAddingTrack, setIsAddingTrack ] = useState( false );
  // const [isLoadingTopTracks, setIsLoadingTopTracks] = useState(true);
  const [ searchResults, setSearchResults ] = useState<Music[]>( [] );
  const [ selectedMusic, setSelectedMusic ] = useState<Music | null>( null );
  const [ showModal, setShowModal ] = useState( false );
  const [ topTracksInBrazil, setTopTracksInBrazil ] = useState<Music[]>( [] );

  const playbackActions = usePlayback();

  // Carrega as músicas populares no Brasil apenas uma vez
  useEffect( () => {
    const fetchTopTracksInBrazil = async () => {
      setIsDebouncing( true ); // Inicia o loading
      try {
        const response = await playbackActions.getTopMusicsInBrazil( Number( trackId ) );
        if ( response?.status === 200 ) {
          setTopTracksInBrazil( response.data );
          // setIsDebouncing(false); // Finaliza o loading
        } else {
          console.error( 'Error fetching top tracks in Brazil' );
        }
      } catch ( error ) {
        console.error( 'Error fetching top tracks in Brazil:', error );
      } finally {
        setIsDebouncing( false ); // Finaliza o loading
      }
    };

    fetchTopTracksInBrazil();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ trackId ] );

  // Atualiza debouncedSearch após um delay (debounce)
  useEffect( () => {
    const handler = setTimeout( () => {
      setDebouncedSearch( search );
    }, 600 );

    return () => {
      clearTimeout( handler );
    };
  }, [ search ] );

  // Busca resultados de pesquisa quando debouncedSearch muda
  useEffect( () => {
    if ( !debouncedSearch || debouncedSearch.trim() === '' ) {
      setSearchResults( [] );
      return;
    }

    const fetchSearchResults = async () => {
      setIsDebouncing( true );
      try {
        const response = await playbackActions.getTrackBySearch( Number( trackId ), debouncedSearch );
        if ( response?.status === 200 ) {
          setSearchResults( response.data );
        } else {
          setPopupMessageData( {
            message: 'Erro ao buscar músicas, por favor tente novamente.',
            redirectTo: '',
            show: true,
          } );
        }
      } catch ( error ) {
        console.error( error );
      } finally {
        setIsDebouncing( false );
      }
    };

    fetchSearchResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ debouncedSearch, trackId ] );

  const handleClick = ( music: Music ) => {
    setSelectedMusic( music );
    setShowModal( true );
  };

  const handleConfirmAddTrack = async () => {
    if ( selectedMusic ) {
      setIsAddingTrack( true );
      try {
        const addMusic = await playbackActions.addTrackToQueue(
          Number( trackId ),
          selectedMusic.album.images[0].url,
          selectedMusic.name,
          selectedMusic.artists.map( ( artist ) => artist.name ).join( ', ' ),
          selectedMusic.uri,
          djToken,
        );

        if ( addMusic?.status === 200 ) {
          handleCloseModal();
          return;
        }

        if ( addMusic?.status === 401 && addMusic.data?.message === 'Queue is closed' ) {
          setPopupMessageData( {
            message: 'A fila foi fechada pelo dono da pista. Não é possível adicionar novas músicas no momento.',
            redirectTo: '',
            show: true,
          } );
        } else if ( addMusic?.status === 403 && addMusic.data?.timeoutUntil ) {
          setPopupMessageData( {
            message: `Você está temporariamente impedido de adicionar músicas à fila até ${new Date( addMusic.data.timeoutUntil ).toLocaleString()}.`,
            redirectTo: '',
            show: true,
          } );
        } else if ( addMusic?.status === 401 &&
          addMusic.data?.message === 'DJ already has the maximum number of songs in the queue' ) {
          setPopupMessageData( {
            message: 'Você atingiu o limite de músicas na fila. Aguarde até que uma seja tocada.',
            redirectTo: '',
            show: true,
          } );
        } else if ( addMusic?.status === 409 ) {
          setPopupMessageData( {
            message: 'Essa música já está na fila, por favor escolha outra.',
            redirectTo: '',
            show: true,
          } );
        } else if ( addMusic?.status === 503 ) {
          setPopupMessageData( {
            message: 'O Spotify está inativo ou sem dispositivo disponível. Inicie a reprodução no Spotify e tente novamente.',
            redirectTo: '',
            show: true,
          } );
        } else {
          setPopupMessageData( {
            message: 'O Spotify não conseguiu adicionar a música. Tente novamente em instantes.',
            redirectTo: '',
            show: true,
          } );
        }
      } catch ( error ) {
        console.error( error );
        setPopupMessageData( {
          message: 'Não foi possível adicionar a música. Verifique sua conexão e tente novamente.',
          redirectTo: '',
          show: true,
        } );
      } finally {
        setIsAddingTrack( false );
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal( false );
    setSelectedMusic( null );
  };

  const memoizedSearchResults = useMemo( () => searchResults, [ searchResults ] );
  const memoizedTopTracksInBrazil = useMemo( () => topTracksInBrazil, [ topTracksInBrazil ] );

  return {
    handleClick,
    handleCloseModal,
    handleConfirmAddTrack,
    isAddingTrack,
    // isLoadingTopTracks,
    isDebouncing,
    memoizedSearchResults,
    memoizedTopTracksInBrazil,
    selectedMusic,
    showModal,
  };
};

export default useAddMusicToQueue;
