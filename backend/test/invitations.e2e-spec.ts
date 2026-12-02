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

  describe('POST /vehicles/:id/invitations', () => {});
});
