import type { HeaderProps } from '../../types/components/Shared';
import '../../styles/shared/Header.css';
import { useCallback , useEffect, useState, useRef, lazy, Suspense } from 'react';
import { Button, Container, Image, Navbar, Spinner } from 'react-bootstrap';
import { FaBars, FaCog, FaShareAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Menu from './Menu';
import { horizontalLogo } from '../../assets/images/characterPath';

// Componentes que não precisam ser carregados inicialmente
const ShareTrackPopup = lazy( () => import( '../tracks/ShareTrackPopup' ) );
const TrackSettingsPopup = lazy( () => import( '../tracks/TrackSettingsPopup' ) );

// Props recebidas
// Componente Header que é responsável por exibir o cabeçalho da aplicação, incluindo o menu lateral e o botão de compartilhar
const Header: React.FC<HeaderProps> = ( { currentRanking, dj, isSlideMenuOpen, onSettingsChange, previousRanking, queueSettings, refreshTrackSettings, setTrackName, showVotePopup, toggleMenu, token, trackId, trackName } ) => {
  const [ showShareTrackPopup, setShowShareTrackPopup ] = useState( false ); // Estado para controlar a exibição do modal de compartilhamento
  const [ showTrackSettingsPopup, setShowTrackSettingsPopup ] = useState( false ); // Estado para controlar a exibição do modal de configurações da pista

  const menuRef = useRef<HTMLDivElement>( null ); // Referência para o menu deslizante
  const navigate = useNavigate(); // Hook para navegação entre páginas

  // Função para fechar o menu
  const closeMenu = useCallback( () => {
    if ( toggleMenu ) {
      toggleMenu( false ); // Chame a função do Track para fechar o menu
    }
  }, [ toggleMenu ] );

  // useEffect para adicionar um listener de evento de clique fora do menu
  useEffect( () => {
    const handleClickOutside = ( event: MouseEvent ) => {
      // Verifica se o clique foi fora do menu
      if ( menuRef.current && !menuRef.current.contains( event.target as Node ) ) {
        closeMenu(); // Chama a função para fechar o menu
      }
    };

    document.addEventListener( 'mousedown', handleClickOutside ); // Adiciona o listener de evento de clique fora do menu

    return () => {
      document.removeEventListener( 'mousedown', handleClickOutside ); // Remove o listener quando o componente é desmontado
    };
  }, [ closeMenu ] );

  // Função para alternar o menu
  const toggleLocalMenu = () => {
    if ( toggleMenu ) {
      toggleMenu( !isSlideMenuOpen ); // Use a prop para alternar o estado do menu
    }
  };

  const openTrackSettings = async () => {
    await refreshTrackSettings?.();
    setShowTrackSettingsPopup( true );
  };

  return (
    // Container principal do cabeçalho
    <Container
      className='text-center text-light' // Classe para centralizar o texto e definir a cor do texto
    >
      <Suspense fallback={ <Spinner /> }>
        { /* Modal para compartilhar a pista ou mostrar detalhes da pista */ }
        <ShareTrackPopup
          show={ showShareTrackPopup }
          onHide={ () => setShowShareTrackPopup( false ) }
          trackId={ trackId || '' }
        />
        { /* Modal para configurações da pista */ }
        <TrackSettingsPopup
          queueSettings={ queueSettings }
          onSettingsChange={ onSettingsChange }
          show={ showTrackSettingsPopup }
          onHide={ () => setShowTrackSettingsPopup( false ) }
          token={ token }
          trackName={ trackName }
          setTrackName={ setTrackName }
        />
      </Suspense>
      { /* Menu deslizante */ }
      <Container
        id='header-container' className={ `slide-menu ${ isSlideMenuOpen ? 'open' : '' }` } // Controla visibilidade do menu
        ref={ menuRef } // Referência para o menu
        // Estilo do menu deslizante
        style={ {
          color: '#000',
          height: '100%',
          left: 0,
          position: 'fixed',
          top: 0,
          transform: isSlideMenuOpen && !showShareTrackPopup && !showVotePopup ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.3s ease',
          width: '250px',
          zIndex: 2000,
        } }>
        { /* Menu lateral */ }
        <Menu
          currentRanking={ currentRanking } // Ranking atual
          dj={ dj } // DJ logado
          previousRanking={ previousRanking } // Ranking anterior
          trackId={ Number( trackId ) } // ID da pista atual
        />
      </Container>
      { /* Cabeçalho */ }
      <Navbar
        className='w-100 header-navbar' // Classe para justificar o conteúdo entre os itens
        // Estilo do cabeçalho
        style={ {
          maxWidth: '100%',
          width: '100%',
        } }>
        { /* Botão para abrir o menu deslizante em dispositivos móveis */ }
        <Container className='header-container-2'
          // Estilo do botão

        >
          <Button
            className='d-xxl-none header-d-xxl-none' // Esconde o botão em telas grandes (não mobile)
            onClick={ toggleLocalMenu } // Chama a função para alternar o menu
            style={ {
              border: 'none',
              marginLeft: '5px',
            } }>
            <FaBars className='bi bi-list' /> { /* Ícone do botão */ }
          </Button>
        </Container>
        { /* Logo horizontal */ }
        <Container className='header-container-3'

        >
          <Navbar.Brand
            className='text-primary' // Classe para definir a cor do texto
            onClick={ () => navigate( `/track/${ trackId }` ) } // Chama a função para redirecionar ao clicar no logo
            // Estilo do logo
            style={ { cursor: 'pointer' } }
          >
            <Image className='header-image'
              alt='Logo "COLABORECA" horizontal' // Texto alternativo da imagem
              src={ horizontalLogo } // Caminho da imagem
              // Estilo da imagem
            />
          </Navbar.Brand>
        </Container>
        <div className='header-actions'>
          <Button
            variant='link'
            className='header-container-4'
            onClick={ () => setShowShareTrackPopup( true ) }
            aria-label='Compartilhar pista'
          >
            <FaShareAlt className='header-fasharealt' />
          </Button>
          <Button
            variant='link'
            className='header-container-5 header-container-6'
            onClick={ openTrackSettings }
            aria-label='Configurações da pista'
          >
            <FaCog className='header-facog' />
          </Button>
        </div>
      </Navbar>
    </Container>
  );
};

export default Header; // Componente Header
