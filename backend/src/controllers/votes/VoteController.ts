import { Request, Response } from 'express';
import VoteQueryService from '../../services/votes/VoteQueryService';
import VoteService from '../../services/votes/VoteService';
import mapStatusHTTP from '../../utils/http/mapStatusHTTP';
import { CreateVoteRequest } from '../../interfaces/api/Vote';
import { TypedRequest } from '../../types/http/TypedRequest';

// Classe responsável por controlar as requisições feitas para o voto
export default class VoteController {
  constructor(
    private voteService: VoteService = new VoteService(),
    private voteQueryService: VoteQueryService = new VoteQueryService(),
  ) { }

  // Método para criar um voto
  async createVote( req: TypedRequest<CreateVoteRequest>, res: Response ) {
    const { musicURI, vote } = req.body; // Pega a URI da música e o voto
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.voteService.createVote( authorization as string, musicURI, vote ); // Chama o serviço de voto para criar um voto
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para verificar se o DJ já votou numa música específica
  async verifyIfDJHasAlreadVoted( req: Request, res: Response ) {
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.voteQueryService.verifyIfDJHasAlreadVoted( authorization as string ); // Chama o serviço de consulta para verificar se o DJ já votou
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para buscar todos os votos de um DJ
  async getAllVotesForThisMusic( req: Request, res: Response ) {
    const { trackId, musicURI } = req.params; // Pega o ID da pista e a URI da música
    const response = await this.voteQueryService.getAllVotesForThisMusic( Number( trackId ), musicURI ); // Chama o serviço de consulta para buscar todos os votos
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }
}