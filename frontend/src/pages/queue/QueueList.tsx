import type { QueueListProps } from '../../types/components/Queue';
import '../../styles/queue/QueueList.css';
import { Col, Container, ListGroupItem, Image, Row } from 'react-bootstrap';
import { logo } from '../../assets/images/characterPath';
import { useNavigate } from 'react-router-dom';

// Componente da lista de músicas da fila de reprodução
const QueueList: React.FC<QueueListProps> = ( { currentTrackIndex, queue, setCurrentTrackIndex, sliderRef, trackId, trackRefs } ) => {
  const navigate = useNavigate(); // Hook para navegação

  // Função para pular para o item clicado no carrossel
  const handleClickTrack = ( index: number ) => {
    setCurrentTrackIndex( index ); // Atualiza o índice da música atual
    sliderRef.current?.slickGoTo( index ); // Atualiza o carrossel para o índice selecionado
  };

  return (
    <Row className='queue-list'>
      { queue.map( ( track, index ) => (
        // Renderiza cada item da fila dentro de uma coluna
        <Col
          className='queue-list-column'
          key={ index } // Chave única para cada item da fila
          md={ 4 } // Define a largura da coluna em telas médias
          onClick={ () => handleClickTrack( index ) } // Adiciona evento de clique para pular para o item clicado
        >
          { /* Item da lista de músicas, que é um ListGroupItem do React Bootstrap */ }
          <ListGroupItem
            className='queue-list-item'
            ref={ ( el: HTMLAnchorElement | null ) => { trackRefs.current[index] = el; } } // Adiciona a referência ao item da fila
          >
            { /* Container para o conteúdo do item da lista */ }
            <Container
              className={ `d-flex align-items-center queue-list-item-content ${ currentTrackIndex === index ? 'active' : '' }` }
            >
              { /* Verifica se a música tem uma imagem de personagem, caso contrário, usa o logo padrão */ }
              { track.characterPath ? (
                // Renderiza o popover com as opções de perfil e chat para o DJ
                <Image
                  alt={ `Música adicionada por ${ track.addedBy }` }
                  className='img-thumbnail i queue-contributor-image' // Classe para estilizar a imagem
                  onClick={ () => navigate( `/track/profile/${ trackId }/${ track.djId }` ) } // Navega para a página de perfil do DJ ou da música
                  // Define o estilo da imagem
                  style={ { cursor: 'pointer', height: '70px', width: '70px' } }
                  src={ track.characterPath } // Caminho da imagem do personagem
                />
              ) : (
                <Image
                  alt='Logo do Colaboreca' // Texto alternativo da imagem
                  className='img-thumbnail queue-contributor-image queue-list-queue-contributor-image' // Classe para estilizar a imagem
                  // Define o estilo da imagem

                  src={ logo } // Caminho da imagem do logo
                />
              ) }
              { /* Container para o texto do item da lista */ }
              <Container
                className='queue-list-copy'
              >
                { /* Nome do DJ que adicionou a música */ }
                <h5
                  className='queue-added-by queue-list-queue-added-by'
                  // Estilo do texto
                  style={ {
                    fontWeight: 'bold',
                    textAlign: 'left',
                    textShadow: '1px 1px 4px #000',
                  } }>
                  { track.addedBy }
                </h5>
                <div
                  className='queue-music-detail queue-list-queue-music-detail'
                  // Estilo do texto
                  style={ {
                    textAlign: 'left',
                    textOverflow: 'ellipsis',
                    width: '100%',
                    whiteSpace: 'nowrap',
                  } }
                  title={ track.musicName + '-' + track.artists }
                >
                  <strong>{ track.musicName }</strong>
                  <br />
                  { track.artists }
                </div>
              </Container>
            </Container>
          </ListGroupItem>
        </Col>
      ) ) }
    </Row>
  );
};

export default QueueList; // Exporta o componente para que possa ser usado em outros lugares
