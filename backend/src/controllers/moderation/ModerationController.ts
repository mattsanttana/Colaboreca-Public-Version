import { Request, Response } from 'express';
import ModerationService from '../../services/moderation/ModerationService';
import mapStatusHTTP from '../../utils/http/mapStatusHTTP';
import { RemoveTimeoutRequest, SetModeratorRequest, TimeoutDJRequest } from '../../interfaces/api/Moderation';
import { TypedRequest } from '../../types/http/TypedRequest';

export default class ModerationController {
  constructor( private moderationService: ModerationService = new ModerationService() ) { }

  async setModerator( req: TypedRequest<SetModeratorRequest>, res: Response ) {
    const response = await this.moderationService.setModerator(
      Number( req.params.djId ),
      req.body.enabled,
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }

  async timeoutDJ( req: TypedRequest<TimeoutDJRequest>, res: Response ) {
    const response = await this.moderationService.timeoutDJ(
      Number( req.params.djId ),
      req.body,
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }

  async removeTimeoutDJ( req: TypedRequest<RemoveTimeoutRequest>, res: Response ) {
    const response = await this.moderationService.removeTimeoutDJ(
      Number( req.params.djId ),
      req.body.type,
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }

  async deleteMessage( req: Request, res: Response ) {
    const response = await this.moderationService.deleteMessage(
      Number( req.params.messageId ),
      req.headers.authorization as string,
    );
    res.status( mapStatusHTTP( response.status ) ).json( response.data );
  }
}
