import { useEffect, useMemo, useRef, useState } from 'react';
import PlayingNow from '../../types/playback/PlayingNow';
import { Vote } from '../../types/votes/Vote';
import { DJPlayingNow } from '../../types/djs/DJ';
import { Music } from '../../types/spotify/SpotifySearchResponse';
import type {
  NewVoteSocketEvent,
  PlaybackUpdatedSocketEvent,
  QueueUpdatedSocketEvent,
  VoteEligibilityUpdatedSocketEvent,
} from '../../interfaces/socket/Playback';
import socket from '../socket/socket';

const initialVoteCounts = { very_good: 0, good: 0, normal: 0, bad: 0, very_bad: 0 };

const useFetchPlaybackData = () => {
  const [ playingNow, setPlayingNow ] = useState<PlayingNow | null>( null );
  const [ votes, setVotes ] = useState<Vote | undefined>();
  const [ displayVoteCounts, setDisplayVoteCounts ] = useState( initialVoteCounts );
  const [ djPlayingNow, setDJPlayingNow ] = useState<DJPlayingNow | null>( null );
  const [ showVotePopup, setShowVotePopup ] = useState( false );
  const [ queue, setQueue ] = useState<Music[]>( [] );
  const [ isLoading, setIsLoading ] = useState( true );
  const lastVoteMusicId = useRef<number | null>( null );
  const lastDJPlayingNow = useRef<DJPlayingNow | null>( null );

  const cardVisible = Boolean( djPlayingNow?.addedBy && !djPlayingNow.addedByApp );

  const voteCounts = useMemo( () => {
    if ( !votes?.voteValues.length ) {return initialVoteCounts;}

    return votes.voteValues.reduce( ( counts, vote ) => {
      counts[vote] += 1;
      return counts;
    }, { ...initialVoteCounts } );
  }, [ votes ] );

  useEffect( () => {
    const handleNewVote = ( data: NewVoteSocketEvent ) => {
      setVotes( ( currentVotes ) => ( {
        voteValues: [ ...( currentVotes?.voteValues ?? [] ), data.vote ],
      } ) );
    };

    const handleQueueUpdated = ( data: QueueUpdatedSocketEvent ) => {
      setQueue( data.spotifyQueue );
    };

    const handlePlaybackUpdated = ( data: PlaybackUpdatedSocketEvent ) => {
      const previousDJ = lastDJPlayingNow.current;
      const sameDJ = Boolean(
        previousDJ && data.djPlayingNow && previousDJ.djId === data.djPlayingNow.djId,
      );
      const nextDJPlayingNow = sameDJ && previousDJ && data.djPlayingNow
        ? {
          ...data.djPlayingNow,
          // Durante a troca o backend pode enviar o mesmo DJ sem os dados
          // visuais por um instante. Preserve o avatar e o nome nesse caso.
          addedBy: previousDJ.addedBy || data.djPlayingNow.addedBy,
          characterPath: previousDJ.characterPath || data.djPlayingNow.characterPath,
        }
        : data.djPlayingNow;

      setPlayingNow( data.playingNow );
      setDJPlayingNow( nextDJPlayingNow );
      if ( nextDJPlayingNow ) {
        lastDJPlayingNow.current = nextDJPlayingNow;
      }
      setQueue( data.spotifyQueue ?? [] );
      setVotes( data.voteValues?.length ? { voteValues: data.voteValues } : undefined );
      setIsLoading( false );
    };

    const handleVoteEligibilityUpdated = (
      data: VoteEligibilityUpdatedSocketEvent,
    ) => {
      if ( data.musicId !== lastVoteMusicId.current ) {
        lastVoteMusicId.current = data.musicId;
        setShowVotePopup( data.canVote );
      } else if ( !data.canVote ) {
        setShowVotePopup( false );
      }
    };

    socket.on( 'new vote', handleNewVote );
    socket.on( 'queue updated', handleQueueUpdated );
    socket.on( 'playback updated', handlePlaybackUpdated );
    socket.on( 'vote eligibility updated', handleVoteEligibilityUpdated );

    return () => {
      socket.off( 'new vote', handleNewVote );
      socket.off( 'queue updated', handleQueueUpdated );
      socket.off( 'playback updated', handlePlaybackUpdated );
      socket.off( 'vote eligibility updated', handleVoteEligibilityUpdated );
    };
  }, [] );

  useEffect( () => {
    setDisplayVoteCounts( voteCounts );
  }, [ voteCounts ] );

  return {
    playingNow,
    initialVoteCounts,
    djPlayingNow,
    showVotePopup,
    setShowVotePopup,
    queue,
    isLoading,
    cardVisible,
    displayVoteCounts,
  };
};

export default useFetchPlaybackData;
