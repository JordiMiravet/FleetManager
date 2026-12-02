import {
  as,
  createVehicle,
  shareVehicle,
  type VehicleBody,
} from './support/api';
import {
  createTestApp,
  UNKNOWN_ID,
  USERS,
  type TestApp,
} from './support/test-app';

interface InvitationBody {
  _id: string;
  vehicleId: string;
  vehicleName: string;
  ownerId: string;
  ownerEmail: string;
  invitedUserId: string;
  invitedEmail: string;
  status: string;
  invitedAt: string;
}

interface ErrorBody {
  message: string | string[];
}

const { owner, guest, stranger } = USERS;

describe('Invitations (e2e)', () => {
  let t: TestApp;
  let vehicle: VehicleBody;

  const invite = (uid: string, vehicleId: string, body: object) =>
    as(t, uid).post(`/vehicles/${vehicleId}/invitations`).send(body);

  beforeAll(async () => {
    t = await createTestApp();
  });

  afterAll(async () => {
    await t.close();
  });

  beforeEach(async () => {
    await t.clearDatabase();
    vehicle = await createVehicle(t, owner.uid, { name: 'Van' });
  });

  describe('POST /vehicles/:id/invitations', () => {
    describe('as the owner', () => {
      it('creates a pending invitation', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: guest.email,
        }).expect(201);
        const body = res.body as InvitationBody;

        expect(body).toMatchObject({
          vehicleId: vehicle._id,
          vehicleName: 'Van',
          ownerId: owner.uid,
          ownerEmail: owner.email,
          invitedUserId: guest.uid,
          invitedEmail: guest.email,
          status: 'pending',
        });
        expect(body._id).toEqual(expect.any(String));
        expect(Number.isNaN(Date.parse(body.invitedAt))).toBe(false);
      });

      it('trims the email', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: `  ${guest.email} `,
        }).expect(201);

        expect((res.body as InvitationBody).invitedEmail).toBe(guest.email);
      });

      it('does not give access to the invited user', async () => {
        await invite(owner.uid, vehicle._id, { email: guest.email }).expect(
          201,
        );

        const guestVehicles = await as(t, guest.uid)
          .get('/vehicles')
          .expect(200);
        const ownerVehicle = await as(t, owner.uid)
          .get(`/vehicles/${vehicle._id}`)
          .expect(200);

        expect(guestVehicles.body).toEqual([]);
        expect((ownerVehicle.body as VehicleBody).users).toEqual([]);
      });

      it('allows inviting different users to the same vehicle', async () => {
        await invite(owner.uid, vehicle._id, { email: guest.email }).expect(
          201,
        );
        await invite(owner.uid, vehicle._id, { email: stranger.email }).expect(
          201,
        );
      });

      it('rejects a second pending invitation for the same user', async () => {
        await invite(owner.uid, vehicle._id, { email: guest.email }).expect(
          201,
        );

        const res = await invite(owner.uid, vehicle._id, {
          email: guest.email,
        }).expect(409);

        expect((res.body as ErrorBody).message).toBe(
          'This user already has a pending invitation for this vehicle',
        );
      });
    });

    describe('invalid invitees', () => {
      it('returns 404 when no user exists with that email', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: 'nobody@example.com',
        }).expect(404);

        expect((res.body as ErrorBody).message).toBe(
          'User not found with this email',
        );
      });

      it('returns 400 when the owner invites themself', async () => {
        const res = await invite(owner.uid, vehicle._id, {
          email: owner.email,
        }).expect(400);

        expect((res.body as ErrorBody).message).toBe(
          'You cannot invite yourself',
        );
      });

      it('returns 400 when the user already has access', async () => {
        await shareVehicle(t, vehicle._id, owner.uid, guest.email);

        const res = await invite(owner.uid, vehicle._id, {
          email: guest.email,
        }).expect(400);

        expect((res.body as ErrorBody).message).toBe(
          'User already has access to this vehicle',
        );
      });
    });

    describe('without being the owner', () => {
      it('returns 403 to a shared user', async () => {
        await shareVehicle(t, vehicle._id, owner.uid, guest.email);

        const res = await invite(guest.uid, vehicle._id, {
          email: stranger.email,
        }).expect(403);

        expect((res.body as ErrorBody).message).toBe(
          'Only the owner can invite users',
        );
      });

      it('returns 404 to a user without access', async () => {
        const res = await invite(stranger.uid, vehicle._id, {
          email: guest.email,
        }).expect(404);

        expect((res.body as ErrorBody).message).toBe('Vehicle not found');
      });

      it('returns 404 for a vehicle that does not exist', async () => {
        await invite(owner.uid, UNKNOWN_ID, { email: guest.email }).expect(404);
      });
    });

    describe('validation', () => {
      it.each([
        ['an invalid email', { email: 'not-an-email' }],
        ['a missing email', {}],
        ['an unknown property', { email: 'a@b.com', role: 'admin' }],
      ])('returns 400 for %s', async (_label, body) => {
        await invite(owner.uid, vehicle._id, body).expect(400);
      });

      it('returns 400 for an invalid vehicle id', async () => {
        const res = await invite(owner.uid, 'not-an-id', {
          email: guest.email,
        }).expect(400);

        expect((res.body as ErrorBody).message).toBe('The id is not valid');
      });
    });
  });
});
