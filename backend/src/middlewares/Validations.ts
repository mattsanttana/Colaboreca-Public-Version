import { Request, Response, NextFunction } from 'express';
import { trackNameSchema, djNameSchema } from '../utils/validation/schemas';
import {
  EditMessageRequest,
  MessageIdsRequest,
  SendMessageRequest,
  ToggleMessageReactionRequest,
} from '../interfaces/api/Chat';
import { CreateDJRequest, UpdateDJRequest } from '../interfaces/api/DJ';
import { RemoveTimeoutRequest, SetModeratorRequest, TimeoutDJRequest } from '../interfaces/api/Moderation';
import { AddTrackToQueueRequest } from '../interfaces/api/Playback';
import { CreateTrackRequest, UpdateTrackRequest } from '../interfaces/api/Track';
import { CreateVoteRequest } from '../interfaces/api/Vote';
import { TypedRequest } from '../types/http/TypedRequest';

// Classe responsável por controlar as validações
export default class Validations {

  // Método para validar o token
  static validateToken( req: Request, res: Response, next: NextFunction ) {
    const { authorization } = req.headers; // Pega o token de autorização

    // Verifica se o token existe, se não existir, retorna um erro e o status correspondente
    if ( !authorization ) {
      return res.status( 401 ).json( { message: 'Token not found' } );
    }

    next(); // Se o token for válido, chama o próximo middleware
  }

  // Método para validar os dados necessários para criar um DJ
  static validateCreateDJ( req: TypedRequest<CreateDJRequest>, res: Response, next: NextFunction ) {
    const { djName, trackId, characterPath } = req.body; // Pega o nome do DJ, o ID da música e o caminho do personagem

    // Verifica se algum dos parâmetros está faltando, se estiver, retorna um erro e o status correspondente
    if ( !djName || !trackId || !characterPath ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    const { error } = djNameSchema.validate( { djName } ); // Valida o nome do DJ

    // Se houver um erro, retorna um erro e o status correspondente
    if ( error ) {
      return res.status( 400 ).json( { message: error.details[0].message } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar o ID da pista
  static validateTrackId( req: Request, res: Response, next: NextFunction ) {
    const { trackId } = req.params; // Pega o ID da pista

    // Se o ID da pista não existir, retorna um erro e o status correspondente
    if ( !trackId ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar o ID
  static validateId( req: Request, res: Response, next: NextFunction ) {
    const { id } = req.params; // Pega o ID

    // Se o ID não existir, retorna um erro e o status correspondente
    if ( !id ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar o ID do DJ
  static validateDJId( req: Request, res: Response, next: NextFunction ) {
    const { djId } = req.params; // Pega o ID do DJ

    // Se o ID do DJ não existir, retorna um erro e o status correspondente
    if ( !djId ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar os dados necessários para atualizar
  static validateUpdateDJ( req: TypedRequest<UpdateDJRequest>, res: Response, next: NextFunction ) {
    const { djName, characterPath } = req.body; // Pega o nome do DJ e o caminho do personagem

    // Se algum dos parâmetros estiver faltando, retorna um erro e o status correspondente
    if ( !djName && !characterPath ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    // Se o nome do DJ existir, valida o nome do DJ
    if ( djName ) {
      const { error } = djNameSchema.validate( { djName } );
      // Se houver um erro, retorna um erro e o status correspondente
      if ( error ) {
        return res.status( 400 ).json( { message: error.details[0].message } );
      }
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar os dados necessários para criar uma pista
  static async validateCreateTrack( req: TypedRequest<CreateTrackRequest>, res: Response, next: NextFunction ) {
    const { trackName, djName, characterPath, code } = req.body; // Pega o nome da pista, o nome do DJ e o código

    // Se algum dos parâmetros estiver faltando, retorna um erro e o status correspondente
    if ( !trackName || !djName || !characterPath || !code ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    const { error: djNameError } = djNameSchema.validate( { djName } ); // Valida o nome do DJ
    const { error: trackNameError } = trackNameSchema.validate( { trackName } ); // Valida o nome da pista

    // Se houver um erro no nome do DJ, retorna um erro e o status correspondente
    if ( djNameError ) {
      return res.status( 400 ).json( { message: djNameError.details[0].message } );
    }

    // Se houver um erro, retorna um erro e o status correspondente
    if ( trackNameError ) {
      return res.status( 400 ).json( { message: trackNameError.details[0].message } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar o nome da pista
  static async validateTrackName( req: TypedRequest<UpdateTrackRequest>, res: Response, next: NextFunction ) {
    const { trackName } = req.body; // Pega o nome da pista

    // Se o nome da pista não existir, retorna um erro e o status correspondente
    if ( !trackName ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    const { error } = trackNameSchema.validate( { trackName } ); // Valida o nome da pista

    // Se houver um erro, retorna um erro e o status correspondente
    if ( error ) {
      return res.status( 400 ).json( { message: error.details[0].message } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar a consulta de pesquisa
  static async validateSearchQuery( req: Request, res: Response, next: NextFunction ) {
    const { search } = req.query; // Pega a consulta de pesquisa

    // Se a consulta de pesquisa não existir, retorna um erro e o status correspondente
    if ( !search ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar os dados necessários para adicionar uma música a fila
  static async validateCreateMusic( req: TypedRequest<AddTrackToQueueRequest>, res: Response, next: NextFunction ) {
    const { cover, name, artists, musicURI } = req.body; // Pega a capa, o nome, os artistas e a URI da música

    // Se algum dos parâmetros estiver faltando, retorna um erro e o status correspondente
    if ( !cover || !name || !artists || !musicURI ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar a criação de um voto
  static async validateCreateVote( req: TypedRequest<CreateVoteRequest>, res: Response, next: NextFunction ) {
    const { musicURI, vote } = req.body; // Pega a URI da música e o voto

    // Se algum dos parâmetros estiver faltando, retorna um erro e o status correspondente
    if ( !musicURI || !vote ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar a URI da música
  static async validateMusicURI( req: Request, res: Response, next: NextFunction ) {
    const { musicURI } = req.params; // Pega a URI da música

    // Se a URI da música não existir, retorna um erro e o status correspondente
    if ( !musicURI ) {
      return res.status( 201 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  // Método para validar o envio de uma menssage
  static async validateSendMessage( req: TypedRequest<SendMessageRequest>, res: Response, next: NextFunction ) {
    const { message } = req.body; // Pega a mensagem

    // Se a mensagem não existir, retorna um erro e o status correspondente
    if ( !message ) {
      return res.status( 400 ).json( { message: 'Missing parameters' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }

  static validateEditMessage( req: TypedRequest<EditMessageRequest>, res: Response, next: NextFunction ) {
    const { message } = req.body;
    if ( typeof message !== 'string' || !message.trim() ) {
      return res.status( 400 ).json( { message: 'Message cannot be empty' } );
    }
    next();
  }

  static validateToggleMessageReaction( req: TypedRequest<ToggleMessageReactionRequest>, res: Response, next: NextFunction ) {
    const { messageId, emoji } = req.body;
    const isFlag = /^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test( emoji );
    const isKeycap = /^[#*0-9]\uFE0F?\u20E3$/u.test( emoji );
    const isValidEmoji =
      typeof emoji === 'string'
      && Array.from( emoji ).length <= 16
      && /^[\p{Emoji}\p{Emoji_Component}\u200D\uFE0F\u20E3]+$/u.test( emoji )
      && ( /\p{Extended_Pictographic}/u.test( emoji ) || isFlag || isKeycap );

    if ( !Number.isInteger( Number( messageId ) ) || Number( messageId ) <= 0 || !isValidEmoji ) {
      return res.status( 400 ).json( { message: 'Invalid message reaction' } );
    }

    next();
  }

  static validateModeratorChange( req: TypedRequest<SetModeratorRequest>, res: Response, next: NextFunction ) {
    if ( typeof req.body.enabled !== 'boolean' ) {
      return res.status( 400 ).json( { message: 'enabled must be a boolean' } );
    }
    next();
  }

  static validateDJTimeout( req: TypedRequest<TimeoutDJRequest>, res: Response, next: NextFunction ) {
    const { type, durationMs } = req.body;
    if (
      ( type !== 'chat' && type !== 'queue' )
      || typeof durationMs !== 'number'
      || !Number.isFinite( durationMs )
    ) {
      return res.status( 400 ).json( { message: 'Invalid timeout request' } );
    }
    next();
  }

  static validateDJTimeoutRemoval( req: TypedRequest<RemoveTimeoutRequest>, res: Response, next: NextFunction ) {
    if ( req.body.type !== 'chat' && req.body.type !== 'queue' ) {
      return res.status( 400 ).json( { message: 'Invalid timeout type' } );
    }
    next();
  }

  static validateMessageId( req: Request, res: Response, next: NextFunction ) {
    if ( !Number.isInteger( Number( req.params.messageId ) ) || Number( req.params.messageId ) <= 0 ) {
      return res.status( 400 ).json( { message: 'Invalid message ID' } );
    }
    next();
  }

  // Método para validar o(s) ID(s) da(s) mensagem(s)
  static async validateMessagesIds( req: TypedRequest<MessageIdsRequest>, res: Response, next: NextFunction ) {
    const { messageIds } = req.body; // Pega o(s) ID(s) da(s) mensagem(s)

    if (
      !Array.isArray( messageIds )
      || messageIds.length === 0
      || messageIds.some( ( id ) => !Number.isInteger( Number( id ) ) || Number( id ) <= 0 )
    ) {
      return res.status( 400 ).json( { message: 'Invalid message IDs' } );
    }

    next(); // Se tudo estiver correto, chama o próximo middleware
  }
}
