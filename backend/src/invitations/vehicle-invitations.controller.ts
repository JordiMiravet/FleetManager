import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { ParseMongoIdPipe } from '../common/pipes/parse-mongo-id.pipe';
import { CreateInvitationDto } from './dtos/create-invitation.dto';
import { InvitationsService } from './invitations.service';

@Controller('vehicles/:id/invitations')
@UseGuards(FirebaseAuthGuard)
export class VehicleInvitationsController {
  constructor(private readonly invitationsService: InvitationsService) {}

  @Post()
  create(
    @Param('id', ParseMongoIdPipe) vehicleId: string,
    @Body() body: CreateInvitationDto,
    @CurrentUser('uid') ownerId: string,
    @CurrentUser('email') ownerEmail: string,
  ) {
    return this.invitationsService.create(vehicleId, body.email, {
      uid: ownerId,
      email: ownerEmail,
    });
  }
}
