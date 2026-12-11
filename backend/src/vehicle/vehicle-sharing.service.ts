import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { VehicleAccessService } from './access/vehicle-access.service';
import { VehicleService } from './vehicle.service';

@Injectable()
export class VehicleSharingService {
  constructor(
    private readonly vehicleService: VehicleService,
    private readonly vehicleAccessService: VehicleAccessService,
  ) {}

  async removeUser(
    vehicleId: string,
    userIdToRemove: string,
    currentUserId: string,
  ): Promise<{ message: string }> {
    const vehicle = await this.vehicleAccessService.findAccessibleVehicle(
      vehicleId,
      currentUserId,
    );
    if (!vehicle) {
      throw new HttpException('Vehicle not found', HttpStatus.NOT_FOUND);
    }

    const isOwner = this.vehicleAccessService.isOwner(vehicle, currentUserId);
    const isSelfRemoval = currentUserId === userIdToRemove;

    if (!isOwner && !isSelfRemoval) {
      throw new HttpException(
        'You can only remove yourself or be the vehicle owner',
        HttpStatus.FORBIDDEN,
      );
    }

    await this.vehicleService.removeUserFromVehicle(vehicleId, userIdToRemove);
    return { message: 'User removed successfully' };
  }
}
