import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { ParseMongoIdPipe } from '../common/pipes/parse-mongo-id.pipe';
import { InvitationsService } from './invitations.service';

@Controller('invitations')
@UseGuards(FirebaseAuthGuard)
export class InvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Get()
  findPending(@CurrentUser('uid') userId: string) {
    return this.invitationsService.findPending(userId);
  }

  @Post(':id/accept')
  @HttpCode(HttpStatus.OK)
  accept(
    @Param('id', ParseMongoIdPipe) id: string,
    @CurrentUser('uid') userId: string,
  ) {
    return this.invitationsService.accept(id, userId);
  }

  @Post(':id/decline')
  @HttpCode(HttpStatus.OK)
  decline(
    @Param('id', ParseMongoIdPipe) id: string,
    @CurrentUser('uid') userId: string,
  ) {
    return this.invitationsService.decline(id, userId);
  }
}
