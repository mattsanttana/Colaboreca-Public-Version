import type { DJProfileProps } from '../../types/components/DJs';
import '../../styles/djs/DJProfile.css';
import { lazy, Suspense, useState } from 'react';
import { Card, Col, Container, Row } from 'react-bootstrap';
import { connect } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import DJProfileMini from './DJProfileMini';
import Header from '../shared/Header';
import Menu from '../shared/Menu';
import { RootState } from '../../redux/store';
import useFetchPlaybackData from '../../utils/playback/useFetchPlaybackData';
import useFetchTrackData from '../../utils/tracks/useFetchTrackData';
import useMenu from '../../utils/shared/useMenu';
import AddedMusicsByDJ from './AddedMusicsByDJ';
import CharactersSelectPopup from './CharactersSelectPopup';
import DeleteConfirmationPopup from './DeleteDJConfirmationPopup';
import EditOrDeleteDJPopup from './EditOrDeleteDJPopup';
import useDJProfile from '../../utils/djs/useDJProfile';
import DJVoteRadar from './DJVoteRadar';
import RankingDJOptionsMenu from '../ranking/RankingDJOptionsMenu';
import useTrack from '../../utils/tracks/useTrack';
import useMessage from '../../utils/chat/useMessage';
import type { DJ } from '../../types/djs/DJ';

// Componentes que não precisam ser carregados inicialmente
const MessagePopup = lazy ( () => import( '../shared/MessagePopup' ) );
const RankingChangePopup = lazy( () => import( '../ranking/RankingChangePopup' ) );
const VotePopup = lazy( () => import( './VotePopup' ) );
const ExpelDJConfirmationPopup = lazy( () => import( './ExpelDJConfirmationPopup' ) );

// Props recebidas pelo redux
// Componente principal da página de perfil do DJ
const DJProfile: React.FC<DJProfileProps> = ( { token } ) => {
  const navigate = useNavigate();
  const trackActions = useTrack();
  const messageActions = useMessage();
  const [ djToExpel, setDJToExpel ] = useState<DJ | null>( null );
  const [ showExpelConfirmation, setShowExpelConfirmation ] = useState( false );

  // Hook personalizado para buscar dados da pista
  const {
    dj, djs, globalPreviousRanking, ownerDJId, popupMessageData, previousRanking, setPopupMessageData, setShowRankingChangePopup,
    queueSettings, refreshTrackSettings, setQueueSettings, setTrackName, showRankingChangePopup, trackName, trackId,
  } = useFetchTrackData( token );

  // Hook personalizado para buscar dados de reprodução
  const {
    djPlayingNow, playingNow, setShowVotePopup, showVotePopup,
  } = useFetchPlaybackData();

  const {
    addedMusics, djProfile, editedCharacterPath, isProfileOwner, setShowDJInfoPopup, setEditedCharacterPath, setShowCharacterPopup,
    setShowDeleteConfirmation, showCharacterPopup, showDeleteConfirmation, showDJInfoPopup,
  } = useDJProfile( token, setPopupMessageData );

  const { isMenuOpen, handleTouchEnd, handleTouchMove, handleTouchStart, setIsMenuOpen } = useMenu(); // Hook personalizado para lidar com o menu

  // Renderiza o componente DJProfile
  return (
    <Container
      className='dj-profile-screen'
      onTouchStart={ handleTouchStart } // Adiciona o evento de toque inicial
      onTouchMove={ handleTouchMove } // Adiciona o evento de movimento do toque
      onTouchEnd={ handleTouchEnd } // Adiciona o evento de toque final
    >
      <Suspense fallback={ null }>
        { /* Componente de popup para altear o avatar */ }
        <CharactersSelectPopup
          onHide={ () => setShowCharacterPopup( false ) } // Função para fechar o popup
          setCharacterPath={ setEditedCharacterPath } // Função de armazenar o novo personagem
          setShowCharacterPopup={ setShowCharacterPopup } // Função de estado do popup de seleção de personagem
          show={ showCharacterPopup } // Estado para exibir o popup
        />
        { /* Componente de popup de confirmação de exclusão */ }
        <DeleteConfirmationPopup
          dj={ dj } // DJ logado
          ownerDjId={ ownerDJId }
          token={ token } // Token do DJ logado
          onHide={ () => setShowDeleteConfirmation( false ) } // Função para fechar o popup
          setPopupMessageData={ setPopupMessageData } // Função para definir os dados do popup de mensagem
          show={ showDeleteConfirmation } // Estado para exibir o popup de confirmação
        />
        <ExpelDJConfirmationPopup
          confirmExpelDJ={ async () => {
            if ( !djToExpel ) {return;}
            const response = await trackActions.expelDJ( djToExpel.id, token );
            setShowExpelConfirmation( false );
            setDJToExpel( null );
            if ( response?.status === 200 ) {
              navigate( `/track/${ trackId }` );
            } else {
              setPopupMessageData( {
                message: 'Não foi possível expulsar este DJ. Tente novamente.',
                redirectTo: '',
                show: true,
              } );
            }
          } }
          onHide={ () => {
            setShowExpelConfirmation( false );
            setDJToExpel( null );
          } }
          show={ showExpelConfirmation }
        />
        { /* Componente de popup para editar ou excluir o DJ */ }
        <EditOrDeleteDJPopup
          dj={ dj } // DJ logado
          token={ token } // Token do DJ logado
          editedCharacterPath={ editedCharacterPath } // Caminho do personagem editado
          setShow={ setShowDJInfoPopup } // Estado para mostrar o popup
          setEditedCharacterPath={ setEditedCharacterPath } // Função para definiri o personagem escolhido
          setPopupMessageData={ setPopupMessageData } // Função pra definir os dados do popup de mensagem
          setShowCharacterPopup={ setShowCharacterPopup } // Função para exibir o popup de seleção de avatar
          show={ showDJInfoPopup } // Estado para exibir o popup de edição ou exclusão
        />
        { /* Componentes de popups de mensagem */ }
        <MessagePopup
          data={ popupMessageData } // Dados da mensagem
          onHide={ () => setPopupMessageData( { ...popupMessageData, show: false } ) } // Função para fechar o popup
        />
        { /* Popup de alteração de ranking */ }
        <RankingChangePopup
          show={ showRankingChangePopup } // Envia o estado do popup como prop
          dj={ dj } // Envia o DJ atual como prop
          ownerDJId={ ownerDJId }
          previousRanking={ previousRanking } // Envia o ranking anterior como prop
          currentRanking={ djs } // Envia o ranking atual como prop
          onHide={ () => setShowRankingChangePopup( false ) } // Função para fechar o popup
          trackName={ trackName } // Nome da pista
          trackToken={ token }
        />
        { /* popup de votação */ }
        <VotePopup
          djPlayingNow={ djPlayingNow } // Envia o DJ que está tocando a música atual como prop
          onHide={ () => setShowVotePopup( false ) }  // Função para fechar o popup
          playingNow={ playingNow } // Envia o estado de reprodução como prop
          show={ showVotePopup } // Envia o estado do popup como prop
        />
      </Suspense>
      <Container className='gradient-border dj-profile-page'>
        { /* Renderiza o cabeçalho com as informações do DJ e o estado do menu */ }
        <Header
          currentRanking={ djs } // Envia o ranking atual como prop
          dj={ dj } // Envia o DJ atual como prop
          isSlideMenuOpen={ isMenuOpen } // Envia o estado do menu como prop (se o popup de votação estiver aberto, o menu não pode ser aberto)
          previousRanking={ globalPreviousRanking } // Envia o ranking anterior como prop
          setTrackName={ setTrackName }
          queueSettings={ queueSettings }
          onSettingsChange={ setQueueSettings }
          refreshTrackSettings={ refreshTrackSettings }
          showVotePopup={ showVotePopup } // Envia o estado do popup de votação
          token={ token } // Envia o token do DJ como prop
          toggleMenu={ setIsMenuOpen } // Função para alternar o estado do menu
          trackId={ trackId } // Envia o ID da pista como prop
          trackName={ trackName } // Envia o nome da pista como prop
        />
        <Row className='dj-profile-content-row'>
          { /* Renderiza o menu lateral (somente para telas não-mobile) */ }
          <Col
            className='d-none d-xxl-block' // Esconde a coluna em telas menores que xxl
            md={ 3 } // Define a largura da coluna em telas médias
          >
            { /* Componente de menu */ }
            <Menu
              currentRanking={ djs } // Envia o ranking atual como prop
              dj={ dj } // Envia o DJ atual como prop
              previousRanking={ globalPreviousRanking } // Envia o ranking anterior como prop
              trackId={ Number( trackId ) } // Envia o ID da pista como prop
            />
          </Col>
          { /* Renderiza a coluna principal com as informações do DJ */ }
          <Col
            className='py-4 dj-profile-main-column' // Adiciona padding vertical
            // Largura para diferentes tamanhos de tela
            md={ 12 }  lg={ 12 }  xl={ 12 } xxl={ 9 }
          >
            <Card
              className='text-center gradient-border dj-profile-card' // Estilo de texto centralizado
            >
              { djProfile && (
                <div className='dj-profile-options'>
                  <RankingDJOptionsMenu
                    actorId={ dj?.id }
                    actorIsModerator={ Boolean( dj?.isModerator ) }
                    alwaysVisible
                    allowSelfExpel
                    showViewProfile={ false }
                    onExpel={ targetDJ => {
                      if ( targetDJ.id === dj?.id ) {
                        setShowDeleteConfirmation( true );
                        return;
                      }

                      setDJToExpel( targetDJ );
                      setShowExpelConfirmation( true );
                    } }
                    onSetModerator={ async ( targetDJId, enabled ) => {
                      const response = await messageActions.setModerator( targetDJId, enabled, token );
                      if ( response?.status !== 200 ) {
                        console.error( 'Could not update DJ moderator role:', response?.data );
                        return false;
                      }
                      return true;
                    } }
                    onStartChat={ targetDJId => navigate( `/track/chat/${ trackId }/${ targetDJId }` ) }
                    onTimeout={ async ( targetDJId, type, durationMs ) => {
                      const response = await messageActions.timeoutDJ( targetDJId, type, durationMs, token );
                      if ( response?.status !== 200 ) {
                        console.error( 'Could not apply DJ timeout:', response?.data );
                        return false;
                      }
                      return true;
                    } }
                    onViewProfile={ targetDJId => navigate( `/track/profile/${ trackId }/${ targetDJId }` ) }
                    ownerDJId={ ownerDJId }
                    targetDJ={ djProfile }
                  />
                </div>
              ) }
              <div className='dj-profile-overview'>
                <DJProfileMini
                  currentRanking={ djs }
                  dj={ djProfile } // Envia o perfil do DJ como prop
                  onEdit={ () => setShowDJInfoPopup( true ) }
                  previousRanking={ globalPreviousRanking }
                  showEditButton={ isProfileOwner }
                />
                <DJVoteRadar addedMusics={ addedMusics } />
              </div>
              { /*Renderiza o componente de músicas adicionadas pelo DJ */ }
              <div className='dj-added-musics-slot'>
                <AddedMusicsByDJ addedMusics={ addedMusics } />
              </div>
            </Card>
          </Col>
        </Row>
      </Container>
    </Container>
  );
};

const mapStateToProps = ( state: RootState ) => ( {
  token: state.reducer.token,
} );

const DJProfileConnected = connect( mapStateToProps )( DJProfile );

export default DJProfileConnected;
