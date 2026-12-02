import { InvitationStatus } from '../enums/invitation-status.enum';
import { InvitationSchema } from './invitation.schema';

describe('InvitationSchema', () => {
  describe('indexes', () => {
    it('allows a single pending invitation per vehicle and invited user', () => {
      expect(InvitationSchema.indexes()).toContainEqual([
        { vehicleId: 1, invitedUserId: 1 },
        expect.objectContaining({
          unique: true,
          partialFilterExpression: { status: InvitationStatus.Pending },
        }),
      ]);
    });
  });
});
