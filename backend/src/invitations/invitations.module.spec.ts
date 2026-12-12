import 'reflect-metadata';

import { MongooseModule } from '@nestjs/mongoose';
import { VehicleAccessModule } from '../vehicle/access/vehicle-access.module';
import { InvitationsController } from './invitations.controller';
import { InvitationsModule } from './invitations.module';
import { InvitationsService } from './invitations.service';
import { InvitationSchema } from './schemas/invitation.schema';
import { VehicleInvitationsController } from './vehicle-invitations.controller';

jest.mock('./vehicle-invitations.controller', () => ({
  VehicleInvitationsController: class VehicleInvitationsController {},
}));

jest.mock('./invitations.controller', () => ({
  InvitationsController: class InvitationsController {},
}));

jest.mock('./invitations.service', () => ({
  InvitationsService: class InvitationsService {},
}));

jest.mock('../vehicle/access/vehicle-access.module', () => ({
  VehicleAccessModule: class VehicleAccessModule {},
}));

jest.mock('./schemas/invitation.schema', () => ({
  Invitation: class Invitation {},
  InvitationSchema: {},
}));

jest.mock('@nestjs/mongoose', () => ({
  MongooseModule: {
    forFeature: jest.fn().mockReturnValue(class MockMongooseModule {}),
  },
}));

const metadata = (key: string): unknown =>
  Reflect.getMetadata(key, InvitationsModule);

describe('InvitationsModule', () => {
  it('registers the vehicle invitations and the invitations controllers', () => {
    expect(metadata('controllers')).toEqual([
      VehicleInvitationsController,
      InvitationsController,
    ]);
  });

  it('provides InvitationsService', () => {
    expect(metadata('providers')).toEqual([InvitationsService]);
  });

  it('exports InvitationsService so the vehicle module can use it', () => {
    expect(metadata('exports')).toEqual([InvitationsService]);
  });

  describe('imports', () => {
    it('imports VehicleAccessModule', () => {
      expect(metadata('imports')).toContain(VehicleAccessModule);
    });

    it('registers the Invitation schema with Mongoose', () => {
      expect(jest.mocked(MongooseModule).forFeature).toHaveBeenCalledWith([
        { name: 'Invitation', schema: InvitationSchema },
      ]);
    });
  });
});
