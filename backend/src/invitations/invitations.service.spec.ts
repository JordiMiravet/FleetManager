import { HttpStatus } from '@nestjs/common';
import { Model } from 'mongoose';
import { FirebaseService } from '../auth/firebase/firebase.service';
import { buildVehicle } from '../common/testing/builders';
import { expectHttpError } from '../common/testing/expect-http-error';
import { VehicleAccessService } from '../vehicle/access/vehicle-access.service';
import { InvitationStatus } from './enums/invitation-status.enum';
import { InvitationsService } from './invitations.service';
import { Invitation } from './schemas/invitation.schema';

// @nestjs/config is an ES module that Jest cannot load in this CommonJS setup.
jest.mock('../auth/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

const EMAIL = 'user@example.com';
const owner = { uid: 'owner-1', email: 'owner@example.com' };
const invitedUser = { uid: 'user-2', email: EMAIL };

const firebaseError = (code: string) =>
  Object.assign(new Error('Firebase error'), { code });

describe('InvitationsService', () => {
  let save: jest.Mock;
  let invitationModel: jest.Mock;
  let findAccessibleVehicle: jest.Mock;
  let getUserByEmail: jest.Mock;
  let service: InvitationsService;

  const invite = (email = EMAIL, inviter = owner) =>
    service.create('vehicle-1', email, inviter);

  beforeEach(() => {
    save = jest.fn();
    invitationModel = jest
      .fn()
      .mockImplementation((data: object) => ({ ...data, save }));
    findAccessibleVehicle = jest.fn();
    getUserByEmail = jest.fn();

    service = new InvitationsService(
      invitationModel as unknown as Model<Invitation>,
      {
        findAccessibleVehicle,
        isOwner: (vehicle: { userId: string }, userId: string) =>
          vehicle.userId === userId,
      } as unknown as VehicleAccessService,
      { getUserByEmail } as unknown as FirebaseService,
    );
  });

  describe('create', () => {
    describe('as the owner', () => {
      beforeEach(() => {
        findAccessibleVehicle.mockResolvedValue(buildVehicle());
        getUserByEmail.mockResolvedValue(invitedUser);
        save.mockResolvedValue({ _id: 'invitation-1' });
      });

      it('creates a pending invitation for the invited user', async () => {
        await expect(invite()).resolves.toEqual({ _id: 'invitation-1' });

        expect(invitationModel).toHaveBeenCalledWith({
          vehicleId: 'vehicle-1',
          vehicleName: 'Car',
          ownerId: 'owner-1',
          ownerEmail: 'owner@example.com',
          invitedUserId: 'user-2',
          invitedEmail: EMAIL,
          status: InvitationStatus.Pending,
        });
        expect(save).toHaveBeenCalledTimes(1);
      });

      it('checks the access of the owner and looks up the email', async () => {
        await invite();

        expect(findAccessibleVehicle).toHaveBeenCalledWith(
          'vehicle-1',
          'owner-1',
        );
        expect(getUserByEmail).toHaveBeenCalledWith(EMAIL);
      });

      it.each<[string, { uid: string; email?: string }, string]>([
        [
          'the email reported by Firebase',
          { uid: 'user-2', email: 'normalized@example.com' },
          'normalized@example.com',
        ],
        [
          'the requested email when Firebase reports none',
          { uid: 'user-2' },
          EMAIL,
        ],
      ])('stores %s', async (_label, record, expected) => {
        getUserByEmail.mockResolvedValue(record);

        await invite();

        expect(invitationModel).toHaveBeenCalledWith(
          expect.objectContaining({ invitedEmail: expected }),
        );
      });

      describe('invalid invitees', () => {
        it('rejects inviting the owner', async () => {
          getUserByEmail.mockResolvedValue({
            uid: 'owner-1',
            email: 'owner@example.com',
          });

          await expectHttpError(
            invite('owner@example.com'),
            HttpStatus.BAD_REQUEST,
            'You cannot invite yourself',
          );
          expect(save).not.toHaveBeenCalled();
        });

        it('rejects a user who already has access to the vehicle', async () => {
          findAccessibleVehicle.mockResolvedValue(
            buildVehicle({ users: [{ userId: 'user-2', email: EMAIL }] }),
          );

          await expectHttpError(
            invite(),
            HttpStatus.BAD_REQUEST,
            'User already has access to this vehicle',
          );
          expect(save).not.toHaveBeenCalled();
        });
      });

      describe('looking up the email in Firebase', () => {
        it.each(['auth/user-not-found', 'auth/invalid-email'])(
          'reports the code "%s" as not found',
          async (code) => {
            getUserByEmail.mockRejectedValue(firebaseError(code));

            await expectHttpError(
              invite(),
              HttpStatus.NOT_FOUND,
              'User not found with this email',
            );
            expect(save).not.toHaveBeenCalled();
          },
        );

        it('does not hide unexpected errors', async () => {
          const error = new Error('network');
          getUserByEmail.mockRejectedValue(error);

          await expect(invite()).rejects.toBe(error);
        });
      });

      it('does not hide persistence errors', async () => {
        const error = new Error('database');
        save.mockRejectedValue(error);

        await expect(invite()).rejects.toBe(error);
      });
    });

    describe('without being the owner', () => {
      it('rejects a vehicle the user cannot access', async () => {
        findAccessibleVehicle.mockResolvedValue(null);

        await expectHttpError(
          invite(),
          HttpStatus.NOT_FOUND,
          'Vehicle not found',
        );
        expect(getUserByEmail).not.toHaveBeenCalled();
      });

      it('rejects a shared user', async () => {
        findAccessibleVehicle.mockResolvedValue(buildVehicle());

        await expectHttpError(
          invite(EMAIL, { uid: 'user-3', email: 'shared@example.com' }),
          HttpStatus.FORBIDDEN,
          'Only the owner can invite users',
        );
        expect(getUserByEmail).not.toHaveBeenCalled();
        expect(save).not.toHaveBeenCalled();
      });
    });
  });
});
