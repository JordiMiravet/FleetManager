import { HttpStatus } from '@nestjs/common';
import { buildVehicle } from '../common/testing/builders';
import { expectHttpError } from '../common/testing/expect-http-error';
import { VehicleAccessService } from './access/vehicle-access.service';
import { VehicleService } from './vehicle.service';
import { VehicleSharingService } from './vehicle-sharing.service';

// VehicleService imports InvitationsService, which imports Firebase and
// @nestjs/config, an ES module that Jest cannot load in this CommonJS setup.
jest.mock('../invitations/invitations.service', () => ({
  InvitationsService: class InvitationsService {},
}));

describe('VehicleSharingService', () => {
  const vehicle = buildVehicle();

  let findAccessibleVehicle: jest.Mock;
  let removeUserFromVehicle: jest.Mock;
  let service: VehicleSharingService;

  beforeEach(() => {
    findAccessibleVehicle = jest.fn();
    removeUserFromVehicle = jest.fn();

    service = new VehicleSharingService(
      { removeUserFromVehicle } as unknown as VehicleService,
      {
        findAccessibleVehicle,
        isOwner: (found: { userId: string }, userId: string) =>
          found.userId === userId,
      } as unknown as VehicleAccessService,
    );
  });

  describe('removeUser', () => {
    const remove = (userIdToRemove: string, currentUserId: string) =>
      service.removeUser('vehicle-1', userIdToRemove, currentUserId);

    it('rejects a vehicle the user cannot access', async () => {
      findAccessibleVehicle.mockResolvedValue(null);

      await expectHttpError(
        remove('user-2', 'owner-1'),
        HttpStatus.NOT_FOUND,
        'Vehicle not found',
      );
      expect(removeUserFromVehicle).not.toHaveBeenCalled();
    });

    describe('with access to the vehicle', () => {
      beforeEach(() => {
        findAccessibleVehicle.mockResolvedValue(vehicle);
        removeUserFromVehicle.mockResolvedValue(undefined);
      });

      it('lets the owner remove another user', async () => {
        await expect(remove('user-2', 'owner-1')).resolves.toEqual({
          message: 'User removed successfully',
        });
        expect(removeUserFromVehicle).toHaveBeenCalledWith(
          'vehicle-1',
          'user-2',
        );
      });

      it('lets a shared user remove themselves', async () => {
        await expect(remove('user-2', 'user-2')).resolves.toEqual({
          message: 'User removed successfully',
        });
        expect(removeUserFromVehicle).toHaveBeenCalledWith(
          'vehicle-1',
          'user-2',
        );
      });

      it('rejects a shared user who removes someone else', async () => {
        await expectHttpError(
          remove('user-3', 'user-2'),
          HttpStatus.FORBIDDEN,
          'You can only remove yourself or be the vehicle owner',
        );
        expect(removeUserFromVehicle).not.toHaveBeenCalled();
      });

      it('propagates the error when removing the user fails', async () => {
        const failure = new Error('Service failure');
        removeUserFromVehicle.mockRejectedValue(failure);

        await expect(remove('user-2', 'owner-1')).rejects.toBe(failure);
      });
    });
  });
});
