import { Request, Response } from 'express';
import ChatReactionService from '../../services/chat/ChatReactionService';
import ChatReadService from '../../services/chat/ChatReadService';
import ChatService from '../../services/chat/ChatService';
import mapStatusHTTP from '../../utils/http/mapStatusHTTP';
import { SendMessageRequest, ToggleMessageReactionRequest, MessageIdsRequest, ReactionMessageIdsRequest, EditMessageRequest } from '../../interfaces/api/Chat';
import { TypedRequest } from '../../types/http/TypedRequest';

// Classe responsável por controlar as requisições feitas para o chat
export default class ChatController {
  constructor(
    private chatService: ChatService = new ChatService(),
    private chatReactionService: ChatReactionService = new ChatReactionService(),
    private chatReadService: ChatReadService = new ChatReadService(),
  ) { }

  // Método para enviar uma mensagem
  async sendMessage( req: TypedRequest<SendMessageRequest>, res: Response ) {
    const data = req.body; // Pega os dados da requisição
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.chatService.sendMessage( data, authorization as string ); // Chama o serviço de chat para enviar a mensagem
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  async toggleMessageReaction( req: TypedRequest<ToggleMessageReactionRequest>, res: Response ) {
    const response = await this.chatReactionService.toggleMessageReaction(
      req.body,
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }

  async editMessage( req: TypedRequest<EditMessageRequest>, res: Response ) {
    const response = await this.chatService.editMessage(
      Number( req.params.messageId ),
      req.body.message,
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }

  // Método para buscar todas as mensagens de um chat
  async findAllMessagesForThisDJ( req: Request, res: Response ) {
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.chatService.findAllMessagesForThisDJ( authorization as string ); // Chama o serviço de chat para buscar todas as mensagens
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para marcar a mensagem como lida
  async markMessagesAsRead( req: TypedRequest<MessageIdsRequest>, res: Response ) {
    const data = req.body; // Pega os dados da requisição
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.chatReadService.markMessagesAsRead( data, authorization as string ); // Chama o serviço de chat para marcar a mensagem como lida
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  async markMessageReactionsAsRead( req: TypedRequest<ReactionMessageIdsRequest>, res: Response ) {
    const response = await this.chatReactionService.markMessageReactionsAsRead(
      req.body,
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }
}