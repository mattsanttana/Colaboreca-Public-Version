import { UniqueConstraintError, Sequelize } from 'sequelize';
import * as config from '../../database/config/database';
import DJModel from '../../models/djs/DJModel';
import TrackModel from '../../models/tracks/TrackModel';
import JWT from '../../utils/auth/JWT';
import { getSocket } from '../../utils/socket/socketIO';
import socketRooms from '../../utils/socket/socketRooms';
import { CreateDJData, UpdateDJData } from '../../types/djs/DJ';
import {
  DJCreatedSocketEvent,
  DJDeletedSocketEvent,
  DJIdSocketEvent,
  DJRemovedSocketEvent,
} from '../../interfaces/socket/SocketEvents';

// Essa é classe que contém toda a lógica de negócio para o DJ
export default class DJService {
  constructor(
    // Injetar as dependências necessárias
    private sequelize: Sequelize = new Sequelize( config ),
    private djModel: DJModel = new DJModel(),
    private trackModel: TrackModel = new TrackModel(),
  ) { }

  // Método para criar um DJ
  async createDJ( data: CreateDJData ) {
    const { djName, trackId, characterPath } = data; // Receber os dados do DJ
    const io = getSocket(); // Obtenha a instância do Socket.IO
    const transaction = await this.sequelize.transaction(); // Iniciar uma transação para garantir a atomicidade da operação
    let transactionCommitted = false;

    try {
      const track = await this.trackModel.findOne( { id: trackId }, { transaction } ); // Verificar se a pista existe

      // Se a pista não existir, retorne uma mensagem de erro
      if ( !track ) {
        await transaction.rollback(); // Se a pista não existir, faça o rollback da transação
        return { status: 'UNAUTHORIZED', data: { message: 'This track does not exist' } };
      }

      const djWithSameName = await this.djModel.findOne( { djName, trackId }, { transaction } ); // Verificar se já existe um DJ com o mesmo nome

      // Se o DJ já existir, retorne uma mensagem de erro
      if ( djWithSameName ) {
        await transaction.rollback(); // Se o DJ já existir, faça o rollback da transação
        return { status: 'CONFLICT', data: { message: 'DJ already exists' } };
      }

      const dj = await this.djModel.create( { djName, characterPath, trackId }, { transaction } ); // Criar um novo DJ

      if ( !dj ) {
        await transaction.rollback();
        return { status: 'ERROR', data: { message: 'An error occurred while creating the DJ' } };
      }

      await transaction.commit(); // Se tudo ocorrer bem, faça o commit da transação
      transactionCommitted = true;

      const token = JWT.sign( { id: dj.id, trackId } ); // Gerar um token com o ID do DJ e o ID da pista

      const response = { ...dj, token }; // Retornar o DJ e o token

      const djCreatedEvent: DJCreatedSocketEvent = { dj };
      io.to( socketRooms.track( trackId ) ).emit( 'dj created', djCreatedEvent ); // Emitir um evento para o Socket.IO de que um novo DJ foi criado

      return { status: 'CREATED', data: response }; // Retornar uma mensagem de sucesso e o status correspondente
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( error );
      if ( !transactionCommitted ) {
        await transaction.rollback();
      }

      if ( error instanceof UniqueConstraintError ) {
        return { status: 'CONFLICT', data: { message: 'DJ already exists' } };
      }
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  // Método para atualizar o DJ
  async updateDJ( characterPath: string | undefined, djName: string | undefined, authorization: string ) {
    const io = getSocket(); // Obtenha a instância do Socket.IO

    try {
      const token = authorization.split( ' ' )[1]; // Pegar o token do cabeçalho
      const decoded = JWT.verify( token ); // Verificar se o token é válido

      // Se o token for inválido, retorne uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const dj = await this.djModel.findOne( { id: decoded.id } ); // Encontrar o DJ pelo ID

      // Se o DJ não for encontrado, retorne uma mensagem de erro
      if ( !dj ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      const updatedFields: UpdateDJData = {}; // Inicializar os campos atualizados

      // Se o nome do DJ for diferente do nome do DJ atual, atualize o nome do DJ
      if ( djName !== undefined && djName !== dj.djName ) {
        updatedFields.djName = djName;
      }

      // Se o caminho do personagem for diferente do caminho do personagem atual, atualize o caminho do personagem
      if ( characterPath !== undefined && characterPath !== dj.characterPath ) {
        updatedFields.characterPath = characterPath;
      }

      // Se não houver campos atualizados, retorne uma mensagem de sucesso
      if ( Object.keys( updatedFields ).length === 0 ) {
        return { status: 'OK', data: { message: 'No fields updated' } };
      }

      // Atualize o DJ com os campos atualizados
      const response = await this.djModel.update( updatedFields, { id: decoded.id } );

      // Se o DJ não for atualizado, retorne uma mensagem de erro
      if ( response[0] === 0 ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      const djUpdatedEvent: DJIdSocketEvent = { djId: decoded.id };
      io.to( socketRooms.track( decoded.trackId ) ).emit( 'dj updated', djUpdatedEvent ); // Emitir um evento para o Socket.IO de que um DJ foi atualizado

      return { status: 'OK', data: { message: 'DJ updated successfully' } }; // Retornar uma mensagem de sucesso com o status correspondente
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( error );
      // Se o erro for de chave única, retorne uma mensagem de conflito
      if ( error instanceof UniqueConstraintError ) {
        return { status: 'CONFLICT', data: { message: 'DJ already exists' } };
      } else if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  // Método para deletar o DJ pelo token fornecido (No caso o usuário está excluindo o próprio perfil)
  async deleteDJ( authorization: string ) {
    const io = getSocket(); // Obtenha a instância do Socket.IO

    try {
      const token = authorization.split( ' ' )[1]; // Pegar o token do cabeçalho

      const decoded = JWT.verify( token ); // Verificar se o token é válido

      // Se o token for inválido, retorne uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const dj = await this.djModel.findOne( { id: decoded.id } ); // Encontrar o DJ pelo ID

      // Se o DJ não for encontrado, retorne uma mensagem de erro
      if ( !dj ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      const track = await this.trackModel.findOne( { id: decoded.trackId } );

      if ( track?.ownerDjId === dj.id ) {
        return { status: 'FORBIDDEN', data: { message: 'The owner DJ cannot be deleted.' } };
      }

      const response = await this.djModel.delete( { id: decoded.id } ); // Deletar o DJ

      // Se o DJ não for deletado, retorne uma mensagem de erro
      if ( response === 0 ) {
        return { status: 'ERROR', data: { message: 'An error occurred' } };
      }

      const djDeletedEvent: DJDeletedSocketEvent = { djId: decoded.id };
      io.to( socketRooms.track( decoded.trackId ) ).emit( 'dj_deleted', djDeletedEvent ); // Emitir um evento para o Socket.IO de que um DJ foi deletado

      return { status: 'OK', data: { message: 'DJ deleted successfully' } }; // Retornar uma mensagem de sucesso com o status correspondente
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }

  // Método para expulsar um DJ da pista a pedido do proprietário
  async expelDJ( id: number, authorization: string ) {
    const io = getSocket(); // Obter a instância do Socket.IO

    try {
      const token = authorization.split( ' ' )[1]; // Obter o token do cabeçalho de autorização
      const decoded = JWT.verify( token ); // Verificar se o token é válido

      // Se o token for inválido, retorne uma mensagem de erro
      if ( typeof decoded === 'string' ) {
        return { status: 'UNAUTHORIZED', data: { message: 'Invalid token' } };
      }

      const track = await this.trackModel.findOne( { id: decoded.trackId } ); // Buscar a pista pelo ID

      // Se a pista não for encontrada, retorne uma mensagem de pista não encontrada
      if ( !track ) {
        return { status: 'NOT_FOUND', data: { message: 'Track not found' } };
      }

      if ( track.ownerDjId !== decoded.id ) {
        return { status: 'FORBIDDEN', data: { message: 'Only the track owner can expel DJs.' } };
      }

      const dj = await this.djModel.findOne( { id } ); // Buscar o DJ pelo ID

      // Se o DJ não for encontrado, retorne uma mensagem de DJ não encontrado
      if ( !dj ) {
        return { status: 'NOT_FOUND', data: { message: 'DJ not found' } };
      }

      // Se o DJ for o dono da pista, retorne uma mensagem de erro
      if ( dj.trackId !== decoded.trackId ) {
        return { status: 'FORBIDDEN', data: { message: 'You do not have permission to delete this DJ.' } };
      }

      if ( dj.id === track.ownerDjId ) {
        return { status: 'FORBIDDEN', data: { message: 'The owner DJ cannot be expelled.' } };
      }

      const response = await this.djModel.delete( { id } ); // Deletar o DJ

      // Se o DJ não for deletado, retorne uma mensagem de erro
      if ( response === 0 ) {
        return { status: 'ERROR', data: { message: 'An error occurred' } };
      }

      const djRemovedEvent: DJRemovedSocketEvent = { id };
      io.to( socketRooms.track( decoded.trackId ) ).emit( 'dj deleted', djRemovedEvent ); // Emitir um evento de DJ deletado

      return { status: 'OK', data: { message: 'DJ deleted' } }; // Retornar uma mensagem de sucesso com o status correspondente
    } catch ( error ) {
      // Se ocorrer um erro, exiba no console e retorne uma mensagem de erro
      console.error( error );
      if ( error instanceof Error ) {
        return { status: 'ERROR', data: { message: error.message } };
      } else {
        return { status: 'ERROR', data: { message: 'An unknown error occurred' } };
      }
    }
  }
}
