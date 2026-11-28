import { Response, Request } from 'express';
import DJService from '../../services/djs/DJService';
import TrackQueryService from '../../services/tracks/TrackQueryService';
import TrackService from '../../services/tracks/TrackService';
import mapStatusHTTP from '../../utils/http/mapStatusHTTP';
import { CreateTrackRequest, UpdateTrackRequest } from '../../interfaces/api/Track';
import { TypedRequest } from '../../types/http/TypedRequest';

// Classe responsável por controlar as requisições feitas para a pista
export default class TrackController {
  constructor(
    private trackService: TrackService = new TrackService(),
    private trackQueryService: TrackQueryService = new TrackQueryService(),
    private djService: DJService = new DJService(),
  ) { }

  // Método para criar uma pista
  async createTrack( req: TypedRequest<CreateTrackRequest>, res: Response ) {
    const data = req.body; // Pega os dados da requisição
    const response = await this.trackService.createTrack( data ); // Chama o serviço de pista para criar uma pista
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para buscar uma pista por ID
  async findTrackById( req: Request, res: Response ) {
    const { id } = req.params; // Pega o ID da pista
    const response = await this.trackQueryService.findTrackById( Number( id ) ); // Chama o serviço de consulta para buscar uma pista por ID
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para logar no aplicativo com o Spotify
  async loginWithSpotify( req: Request, res: Response ) {
    // Dados para a autenticação com o Spotify
    const data = {
      clientId: process.env.COLABORECA_API_CLIENT_ID,
      scopes: 'user-read-private user-read-playback-state user-modify-playback-state user-read-currently-playing user-read-playback-position user-read-recently-played user-read-recently-played',
      redirectURI: 'http://127.0.0.1:5173/login',
    };

    // URL para autenticação com o Spotify
    const URL = `https://accounts.spotify.com/authorize?response_type=code&client_id=${data.clientId}&scope=${encodeURIComponent( data.scopes )}&redirect_uri=${encodeURIComponent( data.redirectURI )}`;

    res.redirect( URL ); // Redirecionar para a URL de autenticação
  }

  // Método para entrar numa pista
  async enterTrack( req: Request, res: Response ) {
    const { id } = req.params; // Pega o ID da pista
    const response = await this.trackQueryService.findTrackById( Number( id ) ); // Chama o serviço de consulta para buscar uma pista por ID
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para verificar se a pista já foi criada para o dispositivo
  async verifyIfTrackAlreadyBeenCreated( req: Request, res: Response ) {
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.trackQueryService.verifyIfTrackAlreadyBeenCreated( authorization as string ); // Chama o serviço de consulta para verificar se a pista já foi criada
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para verificar se o usuário tem acesso à pista
  async verifyTrackAccess( req: Request, res: Response ) {
    const { id } = req.params; // Pega o ID da pista
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.trackQueryService.verifyTrackAccess( Number( id ), authorization as string ); // Chama o serviço de consulta para verificar se o usuário tem acesso à pista
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para atualizar os dados da pista
  async updateTrack( req: TypedRequest<UpdateTrackRequest>, res: Response ) {
    const data = req.body; // Pega os dados da pista
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.trackService.updateTrack( data, authorization as string ); // Chama o serviço de pista para atualizar os dados da pista
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para deletar a pista
  async deleteTrack( req: Request, res: Response ) {
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.trackService.deleteTrack( authorization as string ); // Chama o serviço de pista para deletar a pista
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }

  // Método para a PISTA deletar um DJ
  async deleteDJ( req: Request, res: Response ) {
    const { id } = req.params; // Pega o ID do DJ
    const authorization = req.headers.authorization; // Pega o token de autorização
    const response = await this.djService.expelDJ( Number( id ), authorization as string ); // Chama o serviço de DJs para expulsar um DJ
    res.status( mapStatusHTTP( response.status ) ).json( response.data ); // Retorna a resposta e o status correspondente
  }
}