import { RequestMethod } from '@nestjs/common';
import {
  GUARDS_METADATA,
  HTTP_CODE_METADATA,
  METHOD_METADATA,
  PATH_METADATA,
} from '@nestjs/common/constants';
import { Test } from '@nestjs/testing';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { InvitationsController } from './invitations.controller';
import { InvitationsService } from './invitations.service';

jest.mock('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: class FirebaseAuthGuard {},
}));

jest.mock('./invitations.service', () => ({
  InvitationsService: class InvitationsService {},
}));

const ROUTES: [keyof InvitationsController, RequestMethod, string][] = [
  ['findPending', RequestMethod.GET, '/'],
  ['accept', RequestMethod.POST, ':id/accept'],
  ['decline', RequestMethod.POST, ':id/decline'],
];

describe('InvitationsController', () => {
  const failure = new Error('Service failure');

  const invitationsService = {
    findPending: jest.fn(),
    accept: jest.fn(),
    decline: jest.fn(),
  };

  let controller: InvitationsController;

  beforeEach(async () => {
    jest.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      controllers: [InvitationsController],
      providers: [
        { provide: InvitationsService, useValue: invitationsService },
      ],
    }).compile();

    controller = moduleRef.get(InvitationsController);
  });

  describe('routing', () => {
    it('is mounted under the invitations path', () => {
      expect(Reflect.getMetadata(PATH_METADATA, InvitationsController)).toBe(
        'invitations',
      );
    });

    it('is protected with FirebaseAuthGuard', () => {
      expect(
        Reflect.getMetadata(GUARDS_METADATA, InvitationsController),
      ).toEqual([FirebaseAuthGuard]);
    });

    it.each(ROUTES)(
      'exposes %s with the method %s on the path "%s"',
      (name, method, path) => {
        const handler = InvitationsController.prototype[name] as object;

        expect(Reflect.getMetadata(METHOD_METADATA, handler)).toBe(method);
        expect(Reflect.getMetadata(PATH_METADATA, handler)).toBe(path);
      },
    );

    it.each<[keyof InvitationsController]>([['accept'], ['decline']])(
      'answers %s with the status 200',
      (name) => {
        const handler = InvitationsController.prototype[name] as object;

        expect(Reflect.getMetadata(HTTP_CODE_METADATA, handler)).toBe(200);
      },
    );
  });

  describe('findPending', () => {
    it('returns the pending invitations of the user', async () => {
      const invitations = [{ _id: 'invitation-1' }];
      invitationsService.findPending.mockResolvedValue(invitations);

      await expect(controller.findPending('user-2')).resolves.toBe(invitations);
      expect(invitationsService.findPending).toHaveBeenCalledWith('user-2');
    });

    it('propagates the error of the service', async () => {
      invitationsService.findPending.mockRejectedValue(failure);

      await expect(controller.findPending('user-2')).rejects.toBe(failure);
    });
  });

  describe('accept', () => {
    it('accepts the invitation on behalf of the user', async () => {
      const invitation = { _id: 'invitation-1' };
      invitationsService.accept.mockResolvedValue(invitation);

      await expect(controller.accept('invitation-1', 'user-2')).resolves.toBe(
        invitation,
      );
      expect(invitationsService.accept).toHaveBeenCalledWith(
        'invitation-1',
        'user-2',
      );
    });

    it('propagates the error of the service', async () => {
      invitationsService.accept.mockRejectedValue(failure);

      await expect(controller.accept('invitation-1', 'user-2')).rejects.toBe(
        failure,
      );
    });
  });

  describe('decline', () => {
    it('declines the invitation on behalf of the user', async () => {
      const invitation = { _id: 'invitation-1' };
      invitationsService.decline.mockResolvedValue(invitation);

      await expect(controller.decline('invitation-1', 'user-2')).resolves.toBe(
        invitation,
      );
      expect(invitationsService.decline).toHaveBeenCalledWith(
        'invitation-1',
        'user-2',
      );
    });

    it('propagates the error of the service', async () => {
      invitationsService.decline.mockRejectedValue(failure);

      await expect(controller.decline('invitation-1', 'user-2')).rejects.toBe(
        failure,
      );
    });
  });
});
