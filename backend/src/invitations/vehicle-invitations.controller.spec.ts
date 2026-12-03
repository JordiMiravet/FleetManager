import { RequestMethod } from '@nestjs/common';
import {
  GUARDS_METADATA,
  METHOD_METADATA,
  PATH_METADATA,
} from '@nestjs/common/constants';
import { Test } from '@nestjs/testing';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { InvitationsService } from './invitations.service';
import { VehicleInvitationsController } from './vehicle-invitations.controller';

jest.mock('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: class FirebaseAuthGuard {},
}));

jest.mock('./invitations.service', () => ({
  InvitationsService: class InvitationsService {},
}));

const ROUTES: [keyof VehicleInvitationsController, RequestMethod, string][] = [
  ['findPending', RequestMethod.GET, '/'],
  ['create', RequestMethod.POST, '/'],
  ['cancel', RequestMethod.DELETE, ':invitationId'],
];

describe('VehicleInvitationsController', () => {
  const failure = new Error('Service failure');

  const invitationsService = {
    findPendingByVehicle: jest.fn(),
    create: jest.fn(),
    cancel: jest.fn(),
  };

  let controller: VehicleInvitationsController;

  beforeEach(async () => {
    jest.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      controllers: [VehicleInvitationsController],
      providers: [
        { provide: InvitationsService, useValue: invitationsService },
      ],
    }).compile();

    controller = moduleRef.get(VehicleInvitationsController);
  });

  describe('routing', () => {
    it('is mounted under the invitations path of a vehicle', () => {
      expect(
        Reflect.getMetadata(PATH_METADATA, VehicleInvitationsController),
      ).toBe('vehicles/:id/invitations');
    });

    it('is protected with FirebaseAuthGuard', () => {
      expect(
        Reflect.getMetadata(GUARDS_METADATA, VehicleInvitationsController),
      ).toEqual([FirebaseAuthGuard]);
    });

    it.each(ROUTES)(
      'exposes %s with the method %s on the path "%s"',
      (name, method, path) => {
        const handler = VehicleInvitationsController.prototype[name] as object;

        expect(Reflect.getMetadata(METHOD_METADATA, handler)).toBe(method);
        expect(Reflect.getMetadata(PATH_METADATA, handler)).toBe(path);
      },
    );
  });

  describe('findPending', () => {
    it('returns the pending invitations of the vehicle', async () => {
      const invitations = [{ _id: 'invitation-1' }];
      invitationsService.findPendingByVehicle.mockResolvedValue(invitations);

      await expect(
        controller.findPending('vehicle-1', 'owner-1'),
      ).resolves.toBe(invitations);
      expect(invitationsService.findPendingByVehicle).toHaveBeenCalledWith(
        'vehicle-1',
        'owner-1',
      );
    });

    it('propagates the error of the service', async () => {
      invitationsService.findPendingByVehicle.mockRejectedValue(failure);

      await expect(controller.findPending('vehicle-1', 'owner-1')).rejects.toBe(
        failure,
      );
    });
  });

  describe('create', () => {
    const body = { email: 'user@example.com' };

    it('creates the invitation on behalf of the owner', async () => {
      const invitation = { _id: 'invitation-1' };
      invitationsService.create.mockResolvedValue(invitation);

      await expect(
        controller.create('vehicle-1', body, 'owner-1', 'owner@example.com'),
      ).resolves.toBe(invitation);
      expect(invitationsService.create).toHaveBeenCalledWith(
        'vehicle-1',
        'user@example.com',
        { uid: 'owner-1', email: 'owner@example.com' },
      );
    });

    it('propagates the error of the service', async () => {
      invitationsService.create.mockRejectedValue(failure);

      await expect(
        controller.create('vehicle-1', body, 'owner-1', 'owner@example.com'),
      ).rejects.toBe(failure);
    });
  });

  describe('cancel', () => {
    it('cancels the invitation on behalf of the owner', async () => {
      const invitation = { _id: 'invitation-1' };
      invitationsService.cancel.mockResolvedValue(invitation);

      await expect(
        controller.cancel('vehicle-1', 'invitation-1', 'owner-1'),
      ).resolves.toBe(invitation);
      expect(invitationsService.cancel).toHaveBeenCalledWith(
        'vehicle-1',
        'invitation-1',
        'owner-1',
      );
    });

    it('propagates the error of the service', async () => {
      invitationsService.cancel.mockRejectedValue(failure);

      await expect(
        controller.cancel('vehicle-1', 'invitation-1', 'owner-1'),
      ).rejects.toBe(failure);
    });
  });
});
