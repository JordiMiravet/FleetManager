import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { isUserNotFoundError } from '../auth/firebase/firebase-errors';
import { FirebaseService } from '../auth/firebase/firebase.service';
import { VehicleAccessService } from '../vehicle/access/vehicle-access.service';
import { InvitationStatus } from './enums/invitation-status.enum';
import { Invitation } from './schemas/invitation.schema';

export interface InvitationOwner {
  uid: string;
  email: string;
}

@Injectable()
export class InvitationsService {
  constructor(
    @InjectModel(Invitation.name)
    private readonly invitationModel: Model<Invitation>,
    private readonly vehicleAccessService: VehicleAccessService,
    private readonly firebaseService: FirebaseService,
  ) {}

  async create(
    vehicleId: string,
    email: string,
    owner: InvitationOwner,
  ): Promise<Invitation> {
    const vehicle = await this.vehicleAccessService.findAccessibleVehicle(
      vehicleId,
      owner.uid,
    );

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (!this.vehicleAccessService.isOwner(vehicle, owner.uid)) {
      throw new ForbiddenException('Only the owner can invite users');
    }

    const invitedUser = await this.findUserByEmail(email);

    if (invitedUser.uid === owner.uid) {
      throw new BadRequestException('You cannot invite yourself');
    }

    if (vehicle.users.some((user) => user.userId === invitedUser.uid)) {
      throw new BadRequestException('User already has access to this vehicle');
    }

    const invitation = new this.invitationModel({
      vehicleId,
      vehicleName: vehicle.name,
      ownerId: owner.uid,
      ownerEmail: owner.email,
      invitedUserId: invitedUser.uid,
      invitedEmail: invitedUser.email ?? email,
      status: InvitationStatus.Pending,
    });

    return invitation.save();
  }

  private async findUserByEmail(email: string) {
    try {
      return await this.firebaseService.getUserByEmail(email);
    } catch (error) {
      if (isUserNotFoundError(error)) {
        throw new NotFoundException('User not found with this email');
      }

      throw error;
    }
  }
}
