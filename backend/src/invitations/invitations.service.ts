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

  findPending(userId: string): Promise<Invitation[]> {
    return this.invitationModel
      .find({ invitedUserId: userId, status: InvitationStatus.Pending })
      .sort({ invitedAt: -1 })
      .exec();
  }

  async accept(id: string, userId: string): Promise<Invitation> {
    const invitation = await this.answerPending(
      id,
      userId,
      InvitationStatus.Accepted,
    );

    try {
      await this.vehicleAccessService.addUser(
        invitation.vehicleId,
        userId,
        invitation.invitedEmail,
      );
    } catch (error) {
      await this.invitationModel
        .updateOne({ _id: id }, { status: InvitationStatus.Pending })
        .exec();

      throw error;
    }

    return invitation;
  }

  decline(id: string, userId: string): Promise<Invitation> {
    return this.answerPending(id, userId, InvitationStatus.Declined);
  }

  private async answerPending(
    id: string,
    userId: string,
    status: InvitationStatus,
  ): Promise<Invitation> {
    const invitation = await this.invitationModel
      .findOneAndUpdate(
        { _id: id, invitedUserId: userId, status: InvitationStatus.Pending },
        { status },
        { new: true },
      )
      .exec();

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    return invitation;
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
