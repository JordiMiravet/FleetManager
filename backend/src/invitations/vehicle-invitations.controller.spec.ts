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

const createHandler = (
  Object.getOwnPropertyDescriptor(
    VehicleInvitationsController.prototype,
    'create',
  ) as PropertyDescriptor
).value as object;

describe('VehicleInvitationsController', () => {
  const invitationsService = { create: jest.fn() };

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

    it('exposes create with POST on the root path', () => {
      expect(Reflect.getMetadata(METHOD_METADATA, createHandler)).toBe(
        RequestMethod.POST,
      );
      expect(Reflect.getMetadata(PATH_METADATA, createHandler)).toBe('/');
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
      const failure = new Error('Service failure');
      invitationsService.create.mockRejectedValue(failure);

      await expect(
        controller.create('vehicle-1', body, 'owner-1', 'owner@example.com'),
      ).rejects.toBe(failure);
    });
  });
});
