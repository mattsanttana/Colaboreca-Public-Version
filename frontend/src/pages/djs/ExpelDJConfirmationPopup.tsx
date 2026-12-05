import type { ExpelDJConfirmationPopupProps } from '../../types/components/DJs';
import '../../styles/djs/ExpelDJConfirmationPopup.css';
import { Button, Modal } from 'react-bootstrap';

const ExpelDJConfirmationPopup: React.FC<ExpelDJConfirmationPopupProps> = ( { show, onHide, confirmExpelDJ } ) => {
  return (
    <Modal className='custom-modal' show={ show } onHide={ onHide }>
      <Modal.Header className='expel-djconfirmation-popup-header' closeButton>
        <Modal.Title>Confirmação</Modal.Title>
      </Modal.Header>
      <Modal.Body>Você tem certeza que deseja expulsar este DJ?</Modal.Body>
      <Modal.Footer className='expel-djconfirmation-popup-footer'>
        <Button className='secondary-button' onClick={ onHide }>
          Cancelar
        </Button>
        <Button className='danger-button' onClick={ confirmExpelDJ }>
          Expulsar
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ExpelDJConfirmationPopup;
