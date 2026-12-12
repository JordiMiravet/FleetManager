import { HttpException, HttpStatus } from '@nestjs/common';
import { Model } from 'mongoose';
import { FirebaseService } from '../auth/firebase/firebase.service';
import { buildVehicle } from '../common/testing/builders';
import { expectHttpError } from '../common/testing/expect-http-error';
import { resolvingQuery } from '../common/testing/mongoose-mocks';
import { VehicleAccessService } from '../vehicle/access/vehicle-access.service';
import { InvitationStatus } from './enums/invitation-status.enum';
import { InvitationsService } from './invitations.service';
import { Invitation } from './schemas/invitation.schema';

// @nestjs/config is an ES module that Jest cannot load in this CommonJS setup.
jest.mock('../auth/firebase/firebase.service', () => ({
  FirebaseService: class FirebaseService {},
}));

interface InvitationModelMock extends jest.Mock {
  find: jest.Mock;
  findOneAndUpdate: jest.Mock;
  findOneAndDelete: jest.Mock;
  updateOne: jest.Mock;
  deleteMany: jest.Mock;
}

const EMAIL = 'user@example.com';
const owner = { uid: 'owner-1', email: 'owner@example.com' };
const invitedUser = { uid: 'user-2', email: EMAIL };

const firebaseError = (code: string) =>
  Object.assign(new Error('Firebase error'), { code });

const createInvitationModelMock = (save: jest.Mock): InvitationModelMock =>
  Object.assign(
    jest.fn().mockImplementation((data: object) => ({ ...data, save })),
    {
      find: jest.fn(),
      findOneAndUpdate: jest.fn(),
      findOneAndDelete: jest.fn(),
      updateOne: jest.fn(),
      deleteMany: jest.fn(),
    },
  );

describe('InvitationsService', () => {
  let save: jest.Mock;
  let invitationModel: InvitationModelMock;
  let findAccessibleVehicle: jest.Mock;
  let addUser: jest.Mock;
  let getUserByEmail: jest.Mock;
  let service: InvitationsService;

  beforeEach(() => {
    save = jest.fn();
    invitationModel = createInvitationModelMock(save);
    findAccessibleVehicle = jest.fn();
    addUser = jest.fn();
    getUserByEmail = jest.fn();

    service = new InvitationsService(
      invitationModel as unknown as Model<Invitation>,
      {
        findAccessibleVehicle,
        addUser,
        isOwner: (vehicle: { userId: string }, userId: string) =>
          vehicle.userId === userId,
      } as unknown as VehicleAccessService,
      { getUserByEmail } as unknown as FirebaseService,
    );
  });

  describe('create', () => {
    const invite = (email = EMAIL, inviter = owner) =>
      service.create('vehicle-1', email, inviter);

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

  describe('findPending', () => {
    let sort: jest.Mock;

    const mockInvitations = (invitations: object[]) => {
      sort = jest.fn().mockReturnValue(resolvingQuery(invitations));
      invitationModel.find.mockReturnValue({ sort });
    };

    it('returns the pending invitations of the user', async () => {
      const invitations = [{ _id: 'invitation-1' }];
      mockInvitations(invitations);

      await expect(service.findPending('user-2')).resolves.toBe(invitations);

      expect(invitationModel.find).toHaveBeenCalledWith({
        invitedUserId: 'user-2',
        status: InvitationStatus.Pending,
      });
    });

    it('sorts them from the newest to the oldest', async () => {
      mockInvitations([]);

      await service.findPending('user-2');

      expect(sort).toHaveBeenCalledWith({ invitedAt: -1 });
    });

    it('returns an empty list when the user has none', async () => {
      mockInvitations([]);

      await expect(service.findPending('user-2')).resolves.toEqual([]);
    });
  });

  describe('accept', () => {
    const invitation = {
      _id: 'invitation-1',
      vehicleId: 'vehicle-1',
      invitedUserId: 'user-2',
      invitedEmail: EMAIL,
      status: InvitationStatus.Accepted,
    };

    const accept = () => service.accept('invitation-1', 'user-2');

    beforeEach(() => {
      invitationModel.findOneAndUpdate.mockReturnValue(
        resolvingQuery(invitation),
      );
      invitationModel.updateOne.mockReturnValue(
        resolvingQuery({ modifiedCount: 1 }),
      );
      addUser.mockResolvedValue(undefined);
    });

    it('marks the pending invitation of the user as accepted and returns it', async () => {
      await expect(accept()).resolves.toBe(invitation);

      expect(invitationModel.findOneAndUpdate).toHaveBeenCalledWith(
        {
          _id: 'invitation-1',
          invitedUserId: 'user-2',
          status: InvitationStatus.Pending,
        },
        { status: InvitationStatus.Accepted },
        { new: true },
      );
    });

    it('adds the user to the vehicle with the email of the invitation', async () => {
      await accept();

      expect(addUser).toHaveBeenCalledWith('vehicle-1', 'user-2', EMAIL);
    });

    it('keeps the invitation accepted when the user is added', async () => {
      await accept();

      expect(invitationModel.updateOne).not.toHaveBeenCalled();
    });

    it('reports an invitation that cannot be answered as not found', async () => {
      invitationModel.findOneAndUpdate.mockReturnValue(resolvingQuery(null));

      await expectHttpError(
        accept(),
        HttpStatus.NOT_FOUND,
        'Invitation not found',
      );
      expect(addUser).not.toHaveBeenCalled();
      expect(invitationModel.updateOne).not.toHaveBeenCalled();
    });

    it.each<[string, Error]>([
      [
        'a vehicle that no longer exists',
        new HttpException('Vehicle not found', HttpStatus.NOT_FOUND),
      ],
      ['an unexpected error', new Error('database')],
    ])(
      'puts the invitation back to pending when it fails with %s',
      async (_label, failure) => {
        addUser.mockRejectedValue(failure);

        await expect(accept()).rejects.toBe(failure);

        expect(invitationModel.updateOne).toHaveBeenCalledWith(
          { _id: 'invitation-1' },
          { status: InvitationStatus.Pending },
        );
      },
    );
  });

  describe('decline', () => {
    const invitation = {
      _id: 'invitation-1',
      vehicleId: 'vehicle-1',
      status: InvitationStatus.Declined,
    };

    const decline = () => service.decline('invitation-1', 'user-2');

    it('marks the pending invitation of the user as declined and returns it', async () => {
      invitationModel.findOneAndUpdate.mockReturnValue(
        resolvingQuery(invitation),
      );

      await expect(decline()).resolves.toBe(invitation);

      expect(invitationModel.findOneAndUpdate).toHaveBeenCalledWith(
        {
          _id: 'invitation-1',
          invitedUserId: 'user-2',
          status: InvitationStatus.Pending,
        },
        { status: InvitationStatus.Declined },
        { new: true },
      );
    });

    it('does not give access to the vehicle', async () => {
      invitationModel.findOneAndUpdate.mockReturnValue(
        resolvingQuery(invitation),
      );

      await decline();

      expect(addUser).not.toHaveBeenCalled();
    });

    it('reports an invitation that cannot be answered as not found', async () => {
      invitationModel.findOneAndUpdate.mockReturnValue(resolvingQuery(null));

      await expectHttpError(
        decline(),
        HttpStatus.NOT_FOUND,
        'Invitation not found',
      );
    });
  });

  describe('findPendingByVehicle', () => {
    let sort: jest.Mock;

    const list = (ownerId = 'owner-1') =>
      service.findPendingByVehicle('vehicle-1', ownerId);

    describe('as the owner', () => {
      const mockInvitations = (invitations: object[]) => {
        sort = jest.fn().mockReturnValue(resolvingQuery(invitations));
        invitationModel.find.mockReturnValue({ sort });
      };

      beforeEach(() => {
        findAccessibleVehicle.mockResolvedValue(buildVehicle());
      });

      it('returns the pending invitations of the vehicle', async () => {
        const invitations = [{ _id: 'invitation-1' }];
        mockInvitations(invitations);

        await expect(list()).resolves.toBe(invitations);

        expect(findAccessibleVehicle).toHaveBeenCalledWith(
          'vehicle-1',
          'owner-1',
        );
        expect(invitationModel.find).toHaveBeenCalledWith({
          vehicleId: 'vehicle-1',
          status: InvitationStatus.Pending,
        });
      });

      it('sorts them from the newest to the oldest', async () => {
        mockInvitations([]);

        await list();

        expect(sort).toHaveBeenCalledWith({ invitedAt: -1 });
      });

      it('returns an empty list when there are none', async () => {
        mockInvitations([]);

        await expect(list()).resolves.toEqual([]);
      });
    });

    describe('without being the owner', () => {
      it('rejects a vehicle the user cannot access', async () => {
        findAccessibleVehicle.mockResolvedValue(null);

        await expectHttpError(
          list(),
          HttpStatus.NOT_FOUND,
          'Vehicle not found',
        );
        expect(invitationModel.find).not.toHaveBeenCalled();
      });

      it('rejects a shared user', async () => {
        findAccessibleVehicle.mockResolvedValue(buildVehicle());

        await expectHttpError(
          list('user-3'),
          HttpStatus.FORBIDDEN,
          'Only the owner can manage the invitations of the vehicle',
        );
        expect(invitationModel.find).not.toHaveBeenCalled();
      });
    });
  });

  describe('cancel', () => {
    const cancel = (ownerId = 'owner-1') =>
      service.cancel('vehicle-1', 'invitation-1', ownerId);

    describe('as the owner', () => {
      const invitation = {
        _id: 'invitation-1',
        vehicleId: 'vehicle-1',
        status: InvitationStatus.Pending,
      };

      beforeEach(() => {
        findAccessibleVehicle.mockResolvedValue(buildVehicle());
        invitationModel.findOneAndDelete.mockReturnValue(
          resolvingQuery(invitation),
        );
      });

      it('deletes the pending invitation of the vehicle and returns it', async () => {
        await expect(cancel()).resolves.toBe(invitation);

        expect(invitationModel.findOneAndDelete).toHaveBeenCalledWith({
          _id: 'invitation-1',
          vehicleId: 'vehicle-1',
          status: InvitationStatus.Pending,
        });
      });

      it('reports an invitation that cannot be cancelled as not found', async () => {
        invitationModel.findOneAndDelete.mockReturnValue(resolvingQuery(null));

        await expectHttpError(
          cancel(),
          HttpStatus.NOT_FOUND,
          'Invitation not found',
        );
      });
    });

    describe('without being the owner', () => {
      it('rejects a vehicle the user cannot access', async () => {
        findAccessibleVehicle.mockResolvedValue(null);

        await expectHttpError(
          cancel(),
          HttpStatus.NOT_FOUND,
          'Vehicle not found',
        );
        expect(invitationModel.findOneAndDelete).not.toHaveBeenCalled();
      });

      it('rejects a shared user', async () => {
        findAccessibleVehicle.mockResolvedValue(buildVehicle());

        await expectHttpError(
          cancel('user-3'),
          HttpStatus.FORBIDDEN,
          'Only the owner can manage the invitations of the vehicle',
        );
        expect(invitationModel.findOneAndDelete).not.toHaveBeenCalled();
      });
    });
  });

  describe('deleteByVehicle', () => {
    const deleteInvitations = () => service.deleteByVehicle('vehicle-1');

    it('deletes every invitation of the vehicle whatever its status', async () => {
      invitationModel.deleteMany.mockReturnValue(
        resolvingQuery({ deletedCount: 2 }),
      );

      await expect(deleteInvitations()).resolves.toBeUndefined();

      expect(invitationModel.deleteMany).toHaveBeenCalledWith({
        vehicleId: 'vehicle-1',
      });
    });

    it('does not fail when the vehicle has no invitations', async () => {
      invitationModel.deleteMany.mockReturnValue(
        resolvingQuery({ deletedCount: 0 }),
      );

      await expect(deleteInvitations()).resolves.toBeUndefined();
    });

    it('does not hide persistence errors', async () => {
      const error = new Error('database');
      invitationModel.deleteMany.mockReturnValue({
        exec: jest.fn().mockRejectedValue(error),
      });

      await expect(deleteInvitations()).rejects.toBe(error);
    });
  });
});
