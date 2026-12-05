import type { TrackSettingsPopupProps, NumberStepperProps } from '../../types/components/Tracks';
import '../../styles/tracks/TrackSettingsPopup.css';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Button, Container, Form, Modal, Spinner } from 'react-bootstrap';
import { FaCheck, FaMinus, FaMusic, FaPen, FaPlus, FaRedoAlt, FaTrash, FaVoteYea } from 'react-icons/fa';
import { Settings } from '../../types/tracks/Settings';
import useTrack from '../../utils/tracks/useTrack';
import { useNavigate } from 'react-router-dom';

const EditTrackNamePopup = lazy( () => import( './EditTrackNamePopup' ) ); // Componente que não precisa ser carregado inicialmente

const defaultQueueSettings: Settings = {
  maxSongsPerDJ: 3,
  queueOpen: true,
  veryBadVotesToSkip: 0,
};

const NumberStepper: React.FC<NumberStepperProps> = ( { ariaLabel, max, min, onChange, value } ) => (
  <div className='d-flex align-items-center gap-2'>
    <Button
      aria-label={ `Diminuir ${ariaLabel}` }
      disabled={ value <= min }
      onClick={ () => onChange( value - 1 ) }
      variant='outline-light'
    >
      <FaMinus aria-hidden='true' />
    </Button>
    <span aria-label={ `${value === 0 ? 'desativado' : value} ${ariaLabel}` } aria-live='polite' className='fw-bold text-center track-settings-popup-fw-bold'>
      { value === 0 ? 'Desativado' : value }
    </span>
    <Button
      aria-label={ `Aumentar ${ariaLabel}` }
      disabled={ value >= max }
      onClick={ () => onChange( value + 1 ) }
      variant='outline-light'
    >
      <FaPlus aria-hidden='true' />
    </Button>
  </div>
);

const TrackSettingsPopup: React.FC<TrackSettingsPopupProps> = ( { allowDeleteTrack = true, allowEditTrackName = true, onHide, onSettingsChange, queueSettings = defaultQueueSettings, setTrackName, show, token, trackName } ) => {
  const [ showEditTrackNamePopup, setShowEditTrackNamePopup ] = useState( false ); // Estado para controlar a exibição do modal de edição do nome da pista
  const [ showDeleteConfirmation, setShowDeleteConfirmation ] = useState( false );
  const [ deleteError, setDeleteError ] = useState( '' );
  const [ isDeleting, setIsDeleting ] = useState( false );
  const [ localQueueSettings, setLocalQueueSettings ] = useState<Settings>( queueSettings );
  const [ localTrackName, setLocalTrackName ] = useState( trackName );
  const [ showDiscardConfirmation, setShowDiscardConfirmation ] = useState( false );
  const trackActions = useTrack();
  const navigate = useNavigate();

  const canEditTrackName = allowEditTrackName && !!setTrackName;

  useEffect( () => {
    setLocalQueueSettings( queueSettings );
    setLocalTrackName( trackName );
  }, [ queueSettings, show, trackName ] );

  const hasUnsavedChanges = localTrackName !== trackName
    || localQueueSettings.maxSongsPerDJ !== queueSettings.maxSongsPerDJ
    || localQueueSettings.queueOpen !== queueSettings.queueOpen
    || localQueueSettings.veryBadVotesToSkip !== queueSettings.veryBadVotesToSkip;

  const updateNumberSetting = ( setting: 'maxSongsPerDJ' | 'veryBadVotesToSkip', numericValue: number ) => {
    const limits = setting === 'maxSongsPerDJ'
      ? { min: 0, max: 50 }
      : { min: 0, max: 20 };
    const safeValue = Math.min( limits.max, Math.max( limits.min, numericValue ) );

    const nextSettings: Settings = {
      ...localQueueSettings,
      [setting]: safeValue,
    };

    setLocalQueueSettings( nextSettings );
  };

  const handleQueueToggle = ( checked: boolean ) => {
    setLocalQueueSettings( ( currentSettings ) => ( {
      ...currentSettings,
      queueOpen: checked,
    } ) );
  };

  const handleResetSettings = () => {
    setLocalQueueSettings( defaultQueueSettings );
  };

  const requestClose = () => {
    if ( hasUnsavedChanges ) {
      setShowDiscardConfirmation( true );
      return;
    }

    onHide( false );
  };

  const discardChanges = () => {
    setLocalQueueSettings( queueSettings );
    setLocalTrackName( trackName );
    setShowEditTrackNamePopup( false );
    setShowDiscardConfirmation( false );
    onHide( false );
  };

  const handleSaveSettings = async () => {
    if ( !allowEditTrackName ) {
      onSettingsChange?.( localQueueSettings );
      onHide( false );
      return;
    }

    const response = await trackActions.updateTrack( {
      trackName,
      ...localQueueSettings,
    }, token );

    if ( response?.status === 200 ) {
      setTrackName?.( localTrackName );
      onSettingsChange?.( localQueueSettings );
      onHide( false );
    }
  };

  const openDeleteConfirmation = () => {
    setDeleteError( '' );
    setShowDeleteConfirmation( true );
  };

  const closeDeleteConfirmation = () => {
    if ( isDeleting ) return;
    setDeleteError( '' );
    setShowDeleteConfirmation( false );
  };

  const handleDeleteTrack = async () => {
    if ( isDeleting ) return;

    if ( !token.trim() ) {
      setDeleteError( 'Não foi possível validar sua sessão. Entre novamente para excluir a pista.' );
      return;
    }

    setIsDeleting( true );
    setDeleteError( '' );

    try {
      const response = await trackActions.deleteTrack( token );

      if ( response?.status === 200 ) {
        setShowDeleteConfirmation( false );
        onHide( false );
        navigate( '/' );
        return;
      }

      setDeleteError( response?.status === 401
        ? 'Você não tem permissão para excluir esta pista.'
        : response?.status === 404
          ? 'Esta pista não foi encontrada.'
          : 'Não foi possível excluir a pista. Tente novamente.' );
    } catch {
      setDeleteError( 'Não foi possível excluir a pista. Verifique sua conexão e tente novamente.' );
    } finally {
      setIsDeleting( false );
    }
  };

  return (
    <Modal
      centered
      className='custom-modal' // classe customizada para o modal
      dialogClassName='track-settings-popup-dialog'
      onHide={ requestClose } // Só fecha diretamente quando não houver alterações pendentes
      show={ show } // Estado para controlar a exibição do modal
    >
      { canEditTrackName && (
        <Suspense fallback={ <Spinner/> }>
          <EditTrackNamePopup
            onHide={ setShowEditTrackNamePopup } // Função para definir o estado do popup
            onTrackNameChange={ setLocalTrackName } // Atualiza apenas o rascunho do nome
            show={ showEditTrackNamePopup } // Estado para controlar a exibição do modal de edição do nome da pista
            trackName={ localTrackName } // Nome atual do rascunho
          />
        </Suspense>
      ) }
      <Modal.Header
        className='custom-modal-header track-settings-popup-custom-modal-header' // classe customizada para o cabeçalho do modal
        closeButton // Adiciona um botão de fechar no cabeçalho do modal

      >
        <Modal.Title>Configurações da Pista</Modal.Title>
      </Modal.Header>
      <Modal.Body className='text-center track-settings-popup-body'>
        <Container className='px-1'>
          <Form>
            { canEditTrackName && (
              <Form.Group className='mb-3' controlId='formTrackName'>
                <div className='position-relative'>
                  <Form.Control
                    className='text-center pe-5 track-settings-popup-track-name'
                    readOnly
                    type='text'
                    value={ localTrackName }
                  />
                  <Button
                    aria-label='Editar nome da pista'
                    className='position-absolute top-0 end-0 h-100 rounded-start-0 track-settings-popup-edit-button'
                    onClick={ () => setShowEditTrackNamePopup( true ) }
                    variant='outline-secondary'
                  >
                    <FaPen />
                  </Button>
                </div>
              </Form.Group>
            ) }

            <section className='mb-4 text-start'>
              <div className='d-flex align-items-center gap-2 mb-2'>
                <FaMusic aria-hidden='true' className='text-warning' />
                <h6 className='mb-0 text-uppercase'>Fila de músicas</h6>
              </div>
              <div className='rounded p-3 track-settings-popup-p-3'>
                <Form.Group className='mb-3' controlId='maxSongsPerDJ'>
                  <Form.Label className='mb-1'>Limite por DJ</Form.Label>
                  <Form.Text className='d-block mb-2 text-light opacity-75'>
                    Quantas músicas cada DJ pode manter na fila.
                  </Form.Text>
                  <NumberStepper
                    ariaLabel='músicas por DJ'
                    max={ 50 }
                    min={ 0 }
                    onChange={ ( value ) => updateNumberSetting( 'maxSongsPerDJ', value ) }
                    value={ localQueueSettings.maxSongsPerDJ }
                  />
                  <span className='small text-light opacity-75'>
                    { localQueueSettings.maxSongsPerDJ === 0 ? 'limite desativado' : 'músicas por DJ' }
                  </span>
                </Form.Group>
                <Form.Check
                  checked={ localQueueSettings.queueOpen }
                  id='queueOpen'
                  label='Fila aberta para novas músicas'
                  onChange={ ( event ) => handleQueueToggle( event.target.checked ) }
                  type='switch'
                />
                <Form.Text className='d-block mt-1 text-light opacity-75'>
                  Desative para pausar novas sugestões sem remover as músicas atuais.
                </Form.Text>
              </div>
            </section>

            <section className='mb-4 text-start'>
              <div className='d-flex align-items-center gap-2 mb-2'>
                <FaVoteYea aria-hidden='true' className='text-warning' />
                <h6 className='mb-0 text-uppercase'>Votação</h6>
              </div>
              <div className='rounded p-3 track-settings-popup-p-3-2'>
                <Form.Group className='mb-3' controlId='veryBadVotesToSkip'>
                  <Form.Label className='mb-1'>Votos “Ninguém Merece” para pular</Form.Label>
                  <Form.Text className='d-block mb-2 text-light opacity-75'>
                    A música será pulada ao atingir este número de votos.
                  </Form.Text>
                  <NumberStepper
                    ariaLabel='votos para pular a música'
                    max={ 20 }
                    min={ 0 }
                    onChange={ ( value ) => updateNumberSetting( 'veryBadVotesToSkip', value ) }
                    value={ localQueueSettings.veryBadVotesToSkip }
                  />
                  <span className='small text-light opacity-75'>
                    { localQueueSettings.veryBadVotesToSkip === 0 ? 'votos desativados' : 'votos' }
                  </span>
                </Form.Group>
              </div>
            </section>

            { allowDeleteTrack && (
            <section className='mb-4 text-start track-settings-popup-danger-section'>
              <div className='d-flex align-items-center gap-2 mb-2'>
                <FaTrash aria-hidden='true' className='text-warning' />
                <h6 className='mb-0 text-uppercase'>Excluir pista</h6>
              </div>
              <div className='rounded p-3 track-settings-popup-p-3'>
                <p className='mb-3 track-settings-popup-danger-description'>
                  Exclua esta pista e remova permanentemente todos os DJs, músicas, mensagens e votos.
                </p>
                <Button
                  aria-label='Excluir pista'
                  className='danger-button'
                  onClick={ openDeleteConfirmation }
                >
                  <FaTrash className='me-2' />
                  Excluir pista
                </Button>
              </div>
            </section>
            ) }

          </Form>
        </Container>
      </Modal.Body>
      <Modal.Footer className='border-0 pt-0'>
        <Button
          aria-label='Restaurar configurações padrão'
          className='me-auto'
          onClick={ handleResetSettings }
          title='Restaurar configurações padrão'
          variant='outline-light'
        >
          <FaRedoAlt />
        </Button>
        <Button onClick={ requestClose } variant='outline-light'>
          Cancelar
        </Button>
        <Button disabled={ !hasUnsavedChanges } onClick={ handleSaveSettings } variant='warning'>
          <FaCheck className='me-2' />
          Salvar configurações
        </Button>
      </Modal.Footer>

      { allowDeleteTrack && (
      <Modal
        className='custom-modal track-delete-confirmation-modal'
        onHide={ closeDeleteConfirmation }
        show={ showDeleteConfirmation }
      >
        <Modal.Header className='custom-modal-header' closeButton>
          <Modal.Title>Excluir pista</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            Tem certeza que deseja excluir a pista <strong>{ trackName }</strong>?
            Todos os DJs, músicas, mensagens e votos serão removidos permanentemente.
          </p>
          { deleteError && <div className='text-danger' role='alert'>{ deleteError }</div> }
        </Modal.Body>
        <Modal.Footer>
          <Button className='secondary-button' disabled={ isDeleting } onClick={ closeDeleteConfirmation }>
            Cancelar
          </Button>
          <Button className='danger-button' disabled={ isDeleting } onClick={ handleDeleteTrack }>
            { isDeleting ? 'Excluindo...' : 'Excluir permanentemente' }
          </Button>
        </Modal.Footer>
      </Modal>
      ) }

      <Modal
        className='custom-modal track-discard-confirmation-modal'
        onHide={ () => setShowDiscardConfirmation( false ) }
        show={ showDiscardConfirmation }
      >
        <Modal.Header className='custom-modal-header' closeButton>
          <Modal.Title>Descartar alterações</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Você tem alterações não salvas. Tem certeza que deseja descartá-las?
        </Modal.Body>
        <Modal.Footer>
          <Button className='secondary-button' onClick={ () => setShowDiscardConfirmation( false ) }>
            Continuar editando
          </Button>
          <Button className='danger-button' onClick={ discardChanges }>
            Descartar alterações
          </Button>
        </Modal.Footer>
      </Modal>
    </Modal>
  );
};

export default TrackSettingsPopup;
