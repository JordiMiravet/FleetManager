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
import { Vehicle } from '../vehicle/schemas/vehicle.schema';
import { InvitationStatus } from './enums/invitation-status.enum';
import { Invitation } from './schemas/invitation.schema';

export interface InvitationOwner {
  uid: string;
  email: string;
}

const ONLY_OWNER_INVITES = 'Only the owner can invite users';
const ONLY_OWNER_MANAGES =
  'Only the owner can manage the invitations of the vehicle';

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
    const vehicle = await this.findVehicleOfOwner(
      vehicleId,
      owner.uid,
      ONLY_OWNER_INVITES,
    );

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

  async findPendingByVehicle(
    vehicleId: string,
    ownerId: string,
  ): Promise<Invitation[]> {
    await this.findVehicleOfOwner(vehicleId, ownerId, ONLY_OWNER_MANAGES);

    return this.invitationModel
      .find({ vehicleId, status: InvitationStatus.Pending })
      .sort({ invitedAt: -1 })
      .exec();
  }

  async cancel(
    vehicleId: string,
    invitationId: string,
    ownerId: string,
  ): Promise<Invitation> {
    await this.findVehicleOfOwner(vehicleId, ownerId, ONLY_OWNER_MANAGES);

    const invitation = await this.invitationModel
      .findOneAndDelete({
        _id: invitationId,
        vehicleId,
        status: InvitationStatus.Pending,
      })
      .exec();

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    return invitation;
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

  async deleteByVehicle(vehicleId: string): Promise<void> {
    await this.invitationModel.deleteMany({ vehicleId }).exec();
  }

  private async findVehicleOfOwner(
    vehicleId: string,
    ownerId: string,
    forbiddenMessage: string,
  ): Promise<Vehicle> {
    const vehicle = await this.vehicleAccessService.findAccessibleVehicle(
      vehicleId,
      ownerId,
    );

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found');
    }

    if (!this.vehicleAccessService.isOwner(vehicle, ownerId)) {
      throw new ForbiddenException(forbiddenMessage);
    }

    return vehicle;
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
