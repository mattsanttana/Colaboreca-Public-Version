import '../../styles/shared/NotFound.css';
import { useState } from 'react';
import { Button, Container, Image } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { charactersPaths, horizontalLogo } from '../../assets/images/characterPath';

const NotFound = () => {
  const navigate = useNavigate();
  const [ characterPath ] = useState(
    () => charactersPaths[ Math.floor( Math.random() * charactersPaths.length ) ],
  );

  return (
    <Container className='not-found-page'>
      <main className='not-found-card gradient-border'>
        <Image
          alt='Logo Colaboreca'
          className='not-found-logo'
          src={ horizontalLogo }
        />
        <div className='not-found-content'>
          <div className='not-found-copy'>
            <span className='not-found-eyebrow'>Opa! Essa faixa não existe</span>
            <h1 className='not-found-code'>404</h1>
            <h2 className='not-found-title'>Parece que você se perdeu.</h2>
            <p className='not-found-description'>
              Até nosso DJ procurou essa página na playlist e não encontrou.
              Bora voltar pra pista?
            </p>
            <Button
              className='primary-button not-found-button'
              onClick={ () => navigate( -1 ) }
              type='button'
            >
              Voltar para página anterior
              <span aria-hidden='true'> →</span>
            </Button>
          </div>
          <div className='not-found-character-wrap'>
            <Image
              alt='DJ convidando você a voltar para a pista'
              className='not-found-character'
              src={ characterPath }
            />
            <span className='not-found-speech' aria-hidden='true'>
              Por aqui, DJ!
            </span>
          </div>
        </div>
      </main>
    </Container>
  );
};

export default NotFound;
