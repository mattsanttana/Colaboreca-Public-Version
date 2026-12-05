import type { RankingChangePopupProps } from '../../types/components/Ranking';
import '../../styles/ranking/RankingChangePopup.css';
import { Modal } from 'react-bootstrap';
import Podium from './Podium';
import RankingTable from './RankingTable';

// Props recebidas
// Componente principal do popup de animação de alteração de ranking
const RankingChangePopup: React.FC<RankingChangePopupProps> = ( { currentRanking = [], dj, ownerDJId, onHide, previousRanking = [], show, trackName = '', trackToken } ) => (
  <Modal
    centered
    className='custom-modal ranking-change-modal' // Classe personalizada
    onHide={ onHide } // Função para fechar o popup
    show={ show } // Estado para mostrar o popup
  >
    <Modal.Header
      className='custom-modal-header'
      closeButton // Botão de fechar
    >
      <Modal.Title>Você subiu no ranque!</Modal.Title>
    </Modal.Header>
    <Modal.Body
      className='modal-modal-body ranking-change-popup-modal-modal-body'
      // Estilo do corpo do modal
      style={ {
        overflowY: 'auto',
      } }>
      { /* Componente de pódio */ }
      <Podium
        dj={ dj } // DJ atual
        djs={ currentRanking.slice( 0, 3 ) } // Lista de DJs para o pódio
        trackName={ trackName } // Nome da pista
      />
      <RankingTable
        currentRanking={ currentRanking } // Ranking atual
        dj={ dj } // DJ atual
        ownerDJId={ ownerDJId }
        previousRanking={ previousRanking } // Ranking anterior
        trackToken={ trackToken }
      />
    </Modal.Body>
    <Modal.Footer className='border-0 p-1' />
  </Modal>
);

export default RankingChangePopup;
