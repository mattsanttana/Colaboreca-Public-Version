import type { EditTrackNamePopupProps } from '../../types/components/Tracks';
import '../../styles/tracks/EditTrackNamePopup.css';
import { useState, useEffect, lazy, Suspense  } from 'react';
import { Button, Modal, Form, Spinner } from 'react-bootstrap';

const MessagePopup = lazy( () => import( '../shared/MessagePopup' ) ); // Componente que não precisa ser carregado inicialmente

// Props recebidas
// Componente do popup de informações da pista
const EditTrackNamePopup: React.FC<EditTrackNamePopupProps> = ( { onHide, onTrackNameChange, show, trackName } ) => {
  const [ editedTrackName, setEditedTrackName ] = useState( trackName ); // Estado responsável por armazenar o nome editado da pista
  const [ buttonDisabled, setButtonDisabled ] = useState( false ); // Estado responsável por habilitar/desabilitar o botão
  const [ popupMessageData, setPopupMessageData ] = useState( { message: '', redirectTo: '', show: false } ); // Estado responsável por armazenar os dados do popup de mensagem

  useEffect( () => {
    if ( show ) setEditedTrackName( trackName );
  }, [ show, trackName ] );

  // UseEffect pra verificar se o nome é muito longo, muito curto ou se é igual ao já definido e habilitar/desabilitar o botão dependendo disso
  useEffect( () => {
    const isSameAsTrack = trackName === editedTrackName; // Verifica se o nome editado é igual ao nome da pista
    const isNameTooShort = editedTrackName.trim().length < 3; // Verifica se o nome editado é muito curto
    const isNameTooBig = editedTrackName.length > 32; // Verifica se o nome editado é muito longo

    setButtonDisabled( isSameAsTrack || isNameTooShort || isNameTooBig ); // Habilita/desabilita o botão dependendo das condições
  }, [ trackName, editedTrackName ] );

  // Função responsável por capturar a mudança na entrada
  const handleChange = ( event: React.ChangeEvent<HTMLInputElement> ) => {
    const { value } = event.target;
    setEditedTrackName( value );
  };

  // Função para fechar o popup
  const handleClosePopup = () => {
    onHide( false ); // Fecha o popup
  };

  // Função para lidar com o evento de tecla pressionada
  const handleKeyDown = ( event: React.KeyboardEvent<HTMLInputElement> ) => {
    if ( event.key === 'Enter' && !buttonDisabled ) {
      handleSaveChanges();
    }
  };

  // Função para salvar as alterações feitas no nome da pista
  const handleSaveChanges = () => {
    // Verifica se o nome editado está vazio
    if ( !editedTrackName.trim() ) {
      // Caso esteja vazio, exibe uma mensagem de erro
      setPopupMessageData( {
        message: 'O nome da pista não pode estar vazio', // Mensagem de erro
        redirectTo: '', // Não redireciona
        show: true, // Exibe o popup
      } );
      return;
    }

    onTrackNameChange( editedTrackName.trim() );
    onHide( false ); // Fecha o popup
  };

  return (
    <Modal
      className='custom-modal' // Classe personalizada para o modal
      onHide={ handleClosePopup } // Função para fechar o popup
      show={ show } // Mostrar o popup
    >
      { /* Caso o popup tenha que ser aberto e ainda não tiver carregado renderizar um spinner */ }
      <Suspense fallback={ <Spinner /> }>
        { /* Componente de popup de mensagem */ }
        <MessagePopup
          data={ popupMessageData } // Dados da mensagm
          onHide={ () => setPopupMessageData( { ...popupMessageData, show: false } ) } // Função para fechar o popup
        />
      </Suspense>
      { /* Cabeçalho do popup */ }
      <Modal.Header
        className='custom-modal-header edit-track-name-popup-custom-modal-header' // Classe personalizada para o cabeçalho do modal
        closeButton // Botão de fechar
        // Remove a borda inferior
      >
        <Modal.Title>{ 'Editar Nome da Pista' }</Modal.Title> { /* Título do popup "Excluir Pista/Editar Pista" (dependendo do estado do "showDeleteConfimation") */ }
      </Modal.Header>
      <Modal.Body
        className='text-center' // Classe para centralizar o texto
      >
        <Form>
          <Form.Group
            className='mb-3' // Classe para margem inferior
          >
            { /* Campo de texto para editar o nome da pista */ }
            <Form.Control
              className='text-center edit-track-name-popup-control' // Classe para centralizar o texto
              onChange={ handleChange } // Função para atualizar o nome editado
              onKeyDown={ handleKeyDown } // Função para lidar com o evento de tecla pressionada
              type='text' // Tipo do campo de texto
              value={ editedTrackName } // Valor do nome que será aplicado ao salvar as configurações
            />
          </Form.Group>
        </Form>
      </Modal.Body>
      { /* Rodapé do popup */ }
      <Modal.Footer
        className='d-flex justify-content-center edit-track-name-popup-footer' // Classe para centralizar o conteúdo
        // Remove a borda superior
      >
        <>
          <Button
            className='me-2' // Classe para margem direita
            disabled={ buttonDisabled } // Desabilita o botão se o nome editado for inválido
            onClick={ handleSaveChanges } // Função para salvar as alterações
            variant='primary' // Cor do botão
          >
              Aplicar nome
          </Button>
        </>
      </Modal.Footer>
    </Modal>
  );
};

export default EditTrackNamePopup; // Exporta o componente
