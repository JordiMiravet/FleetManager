import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Vehicle } from '../schemas/vehicle.schema';

@Injectable()
export class VehicleAccessService {
  constructor(
    @InjectModel(Vehicle.name) private readonly vehicleModel: Model<Vehicle>,
  ) {}

  buildAccessFilter(userId: string) {
    return { $or: [{ userId }, { 'users.userId': userId }] };
  }

  findAccessibleVehicles(userId: string): Promise<Vehicle[]> {
    return this.vehicleModel.find(this.buildAccessFilter(userId)).exec();
  }

  findAccessibleVehicle(
    vehicleId: string,
    userId: string,
  ): Promise<Vehicle | null> {
    return this.vehicleModel
      .findOne({ _id: vehicleId, ...this.buildAccessFilter(userId) })
      .exec();
  }

  async findAccessibleVehicleIds(userId: string): Promise<string[]> {
    const vehicles = await this.vehicleModel
      .find(this.buildAccessFilter(userId))
      .select('_id')
      .exec();

    return vehicles.map((vehicle) => vehicle._id.toString());
  }

  isOwner(vehicle: Vehicle, userId: string): boolean {
    return vehicle.userId === userId;
  }

  async addUser(
    vehicleId: string,
    userId: string,
    email: string,
  ): Promise<void> {
    const updatedVehicle = await this.vehicleModel
      .findOneAndUpdate(
        { _id: vehicleId, 'users.userId': { $ne: userId } },
        { $push: { users: { userId, email } } },
      )
      .exec();

    if (updatedVehicle) {
      return;
    }

    const vehicleExists = await this.vehicleModel
      .exists({ _id: vehicleId })
      .exec();
    if (!vehicleExists) {
      throw new HttpException('Vehicle not found', HttpStatus.NOT_FOUND);
    }

    throw new HttpException(
      'User already has access to this vehicle',
      HttpStatus.BAD_REQUEST,
    );
  }
}
