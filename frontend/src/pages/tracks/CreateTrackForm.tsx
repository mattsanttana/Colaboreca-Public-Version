import type { CreateTrackFormProps } from '../../types/components/Tracks';
import '../../styles/tracks/CreateTrackForm.css';
import { Button, Container, Form, Image, ProgressBar, Spinner } from 'react-bootstrap';
import { horizontalLogo } from '../../assets/images/characterPath';
import DJCreationFields from '../djs/DJCreationFields';

const CreateTrackForm: React.FC<CreateTrackFormProps> = ( {
  buttonDisabled,
  characterPath,
  djName,
  isSubmitting,
  onCharacterChange,
  onDJNameChange,
  onKeyDown,
  onOpenTrackSettings,
  onSubmit,
  onTrackNameChange,
  trackName,
} ) => (
  <Container className='d-flex flex-column align-items-center justify-content-center gradient-border create-track-container-2'>
    <Image
      alt='logo'
      className='img-fluid shadow-lg create-track-image'
      src={ horizontalLogo }
    />
    <h1 className='create-track-title' style={ { marginBottom: '0.25rem' } }>
      Crie sua Pista
    </h1>
    <p className='create-track-text'>
      Monte sua pista e veja quem manda melhor no som.
    </p>
    <div className='create-track-wrapper'>
      <small className='create-track-small'>
        Progresso da Criação
      </small>
      <ProgressBar
        className='custom-progress-bar'
        now={ ( trackName.length > 2 ? 50 : 0 ) + ( djName.length > 2 ? 50 : 0 ) }
        style={ {
          height: '4px',
          marginTop: '0.5rem',
          background: 'linear-gradient(to bottom, #494c80, #a8dadc, #186ea7, #4cc9f0)',
        } }
      />
    </div>
    <DJCreationFields
      characterPath={ characterPath }
      djName={ djName }
      onCharacterChange={ onCharacterChange }
      onDJNameChange={ onDJNameChange }
      onKeyDown={ onKeyDown }
      trackName={ trackName }
    />
    <Form className='create-track-form'>
      <Form.Group className='mb-2'>
        <Form.Label className='create-track-label'>
          🎵 Nome da Pista
          { trackName.length >= 3 && trackName.length <= 32 && (
            <span className='create-track-label-2'>✓</span>
          ) }
        </Form.Label>
        <Form.Control
          autoComplete='off'
          className='text-center custom-input create-track-custom-input'
          maxLength={ 32 }
          onChange={ onTrackNameChange }
          onKeyDown={ onKeyDown }
          placeholder='Ex: Festa do João 🔥'
          style={ { position: 'relative' } }
          type='text'
          value={ trackName }
        />
        <div className='create-track-wrapper-2'>
          <small
            className='create-track-small-2'
            style={ { color: trackName.length < 3 ? '#ff6b6b' : '#00d4aa' } }
          >
            { trackName.length }/32
          </small>
          { trackName.length > 0 && trackName.length < 3 && (
            <small className='create-track-small-3'>
              Mínimo 3 caracteres
            </small>
          ) }
          { trackName.length >= 3 && (
            <small className='create-track-small-4'>
              ✓ Nome válido!
            </small>
          ) }
        </div>
      </Form.Group>
      <div className='create-track-wrapper-3'>
        <Button
          className='primary-button'
          onClick={ onOpenTrackSettings }
          variant='outline-light'
          style={ {
            height: '42px',
            width: '100%',
            fontWeight: 'bold',
            border: '1px solid rgba(168, 218, 220, 0.35)',
            background: 'rgba(15, 23, 42, 0.7)',
            color: '#dffcff',
            boxShadow: '0 0 18px rgba(76, 201, 240, 0.08)',
          } }
        >
          ⚙️ Configurações da pista
        </Button>
      </div>
      <div className='create-track-wrapper-4'>
        <Button
          className='primary-button create-track-primary-button'
          disabled={ buttonDisabled || isSubmitting }
          onClick={ onSubmit }
          style={ {
            opacity: buttonDisabled ? 0.5 : 1,
            transform: buttonDisabled ? 'scale(0.98)' : 'scale(1)',
          } }
        >
          { isSubmitting ? (
            <Spinner animation='border' size='sm' />
          ) : trackName.length >= 3 && djName.length >= 3 ? (
            '🚀 Criar Pista'
          ) : (
            '🔒 Preencha os Campos'
          ) }
        </Button>
      </div>
      <div className='text-center'>
        { trackName.length >= 3 && djName.length >= 3 ? (
          <small className='create-track-small-5'>
            ✓ Tudo pronto! Você está prestes a criar sua pista colaborativa
          </small>
        ) : (
          <small className='create-track-small-6'>
            💡 Preencha o nome da pista e seu vulgo para começar
          </small>
        ) }
      </div>
      <div className='text-center create-track-wrapper-5'>
        <small className='create-track-small-7'>
          Sua pista poderá receber outros DJs. Compartilhe com seus amigos depois de criar!
        </small>
      </div>
    </Form>
  </Container>
);

export default CreateTrackForm;
