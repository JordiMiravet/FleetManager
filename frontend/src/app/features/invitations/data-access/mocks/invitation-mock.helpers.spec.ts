import { MOCK_VEHICLES } from '../../../vehicle/data-access/mocks/vehicle-data.mock';
import { VehicleInterface } from '../../../vehicle/models/vehicle';
import { InvitationStatus } from '../../enums/invitation-status.enum';
import { VehicleInvitation } from '../../models/invitation';
import { MOCK_INVITATIONS, MOCK_INVITED_VEHICLES } from './invitation-data.mock';
import { addMockInvitedVehicle, createMockInvitation } from './invitation-mock.helpers';

const existingVehicle: VehicleInterface = {
  _id: '1',
  name: 'Pagani',
  model: 'Huayra',
  plate: 'P123',
};

describe('invitation mock helpers', () => {

  describe('mock data', () => {

    it('should have an invited vehicle for every mock invitation', () => {
      MOCK_INVITATIONS.forEach(invitation => {
        expect(MOCK_INVITED_VEHICLES.some(vehicle => vehicle._id === invitation.vehicleId)).toBeTrue();
      });
    });

    it('should not reuse the ids or plates of the mock vehicles', () => {
      const vehicleIds = MOCK_VEHICLES.map(vehicle => vehicle._id);
      const plates = MOCK_VEHICLES.map(vehicle => vehicle.plate);

      MOCK_INVITED_VEHICLES.forEach(vehicle => {
        expect(vehicleIds).not.toContain(vehicle._id);
        expect(plates).not.toContain(vehicle.plate);
      });
    });

    it('should only have pending mock invitations', () => {
      MOCK_INVITATIONS.forEach(invitation => {
        expect(invitation.status).toBe(InvitationStatus.Pending);
      });
    });

    it('should not repeat the ids of the mock invitations', () => {
      const ids = MOCK_INVITATIONS.map(invitation => invitation._id);

      expect(new Set(ids).size).toBe(ids.length);
    });

    it('should not repeat the ids of the invited vehicles', () => {
      const ids = MOCK_INVITED_VEHICLES.map(vehicle => vehicle._id);

      expect(new Set(ids).size).toBe(ids.length);
    });

  });

  describe('addMockInvitedVehicle', () => {

    const invitation = MOCK_INVITATIONS[0];
    const invitedVehicle = MOCK_INVITED_VEHICLES[0];

    describe('when adding an invited vehicle', () => {

      it('should append the vehicle of the invitation to the list', () => {
        const result = addMockInvitedVehicle([existingVehicle], invitation, 'JordiTheBest');

        expect(result).toHaveSize(2);
        expect(result[1]._id).toBe(invitedVehicle._id);
      });

      it('should keep the vehicles that were already in the list', () => {
        const result = addMockInvitedVehicle([existingVehicle], invitation, 'JordiTheBest');

        expect(result[0]).toBe(existingVehicle);
      });

      it('should keep the data and the owner of the invited vehicle', () => {
        const [added] = addMockInvitedVehicle([], invitation, 'JordiTheBest');

        expect(added.name).toBe(invitedVehicle.name);
        expect(added.plate).toBe(invitedVehicle.plate);
        expect(added.userId).toBe(invitedVehicle.userId);
      });

      it('should add the current user to the users of the vehicle', () => {
        const [added] = addMockInvitedVehicle([], invitation, 'JordiTheBest');

        expect(added.users).toEqual([
          { userId: 'JordiTheBest', email: invitation.invitedEmail },
        ]);
      });

      it('should use the mock user when there is no current user', () => {
        const [added] = addMockInvitedVehicle([], invitation);

        expect(added.users).toEqual([
          { userId: 'mock-user', email: invitation.invitedEmail },
        ]);
      });

      it('should add the vehicle that belongs to each mock invitation', () => {
        MOCK_INVITATIONS.forEach(mockInvitation => {
          const [added] = addMockInvitedVehicle([], mockInvitation, 'JordiTheBest');

          expect(added._id).toBe(mockInvitation.vehicleId);
        });
      });

      it('should keep the location of the invited vehicle', () => {
        const [added] = addMockInvitedVehicle([], invitation, 'JordiTheBest');

        expect(added.location).toEqual(invitedVehicle.location);
      });

    });

    describe('when the invited vehicle cannot be added', () => {

      it('should not add the vehicle when it is already in the list', () => {
        const vehicles = [{ ...invitedVehicle }];

        expect(addMockInvitedVehicle(vehicles, invitation, 'JordiTheBest')).toBe(vehicles);
      });

      it('should return the same list when the vehicle of the invitation is unknown', () => {
        const unknownInvitation: VehicleInvitation = { ...invitation, vehicleId: 'unknown' };
        const vehicles = [existingVehicle];

        expect(addMockInvitedVehicle(vehicles, unknownInvitation, 'JordiTheBest')).toBe(vehicles);
      });

      it('should not add the vehicle twice when it is added two times in a row', () => {
        const once = addMockInvitedVehicle([], invitation, 'JordiTheBest');
        const twice = addMockInvitedVehicle(once, invitation, 'JordiTheBest');

        expect(twice).toHaveSize(1);
      });

    });

    describe('immutability', () => {

      it('should not modify the original list', () => {
        const vehicles = [existingVehicle];

        addMockInvitedVehicle(vehicles, invitation, 'JordiTheBest');

        expect(vehicles).toEqual([existingVehicle]);
      });

      it('should not modify the mock vehicle', () => {
        addMockInvitedVehicle([], invitation, 'JordiTheBest');

        expect(invitedVehicle.users).toEqual([]);
      });

    });

  });

  describe('createMockInvitation', () => {

    const owner = { uid: 'JordiTheBest', email: 'jordi@fleetmanager.dev' };

    describe('vehicle data', () => {

      it('should take the id and the name from the vehicle', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', owner);

        expect(invitation.vehicleId).toBe('1');
        expect(invitation.vehicleName).toBe('Pagani');
      });

      it('should use an empty vehicle id when the vehicle has none', () => {
        const invitation = createMockInvitation({ name: 'Pagani', model: 'Huayra', plate: 'P123' }, 'user@example.com', owner);

        expect(invitation.vehicleId).toBe('');
      });

    });

    describe('owner data', () => {

      it('should take the owner data from the current user', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', owner);

        expect(invitation.ownerId).toBe('JordiTheBest');
        expect(invitation.ownerEmail).toBe('jordi@fleetmanager.dev');
      });

      it('should use the mock owner when there is no current user data', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', {});

        expect(invitation.ownerId).toBe('mock-user');
        expect(invitation.ownerEmail).toBe('mock-user@fleetmanager.dev');
      });

      it('should use the mock owner email when the current user has no email', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', { uid: 'JordiTheBest', email: null });

        expect(invitation.ownerEmail).toBe('mock-user@fleetmanager.dev');
      });

      it('should use the mock owner id when the current user has only an email', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', { email: 'jordi@fleetmanager.dev' });

        expect(invitation.ownerId).toBe('mock-user');
        expect(invitation.ownerEmail).toBe('jordi@fleetmanager.dev');

      });
    });

    describe('invitation data', () => {

      it('should keep the invited email', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', owner);

        expect(invitation.invitedEmail).toBe('user@example.com');
      });

      it('should create a pending invitation', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', owner);

        expect(invitation.status).toBe(InvitationStatus.Pending);
      });

      it('should set the current date as the invitation date', () => {
        const invitation = createMockInvitation(existingVehicle, 'user@example.com', owner);

        expect(Number.isNaN(Date.parse(invitation.invitedAt))).toBeFalse();
      });

      it('should create a different id for every invitation', () => {
        const first = createMockInvitation(existingVehicle, 'user@example.com', owner);
        const second = createMockInvitation(existingVehicle, 'user@example.com', owner);

        expect(first._id).not.toBe(second._id);
      });

      it('should set the exact current date as the invitation date', () => {
        jasmine.clock().withMock(() => {
          jasmine.clock().mockDate(new Date('2026-08-10T10:00:00.000Z'));

          const invitation = createMockInvitation(existingVehicle, 'user@example.com', owner);

          expect(invitation.invitedAt).toBe('2026-08-10T10:00:00.000Z');
        });
      });

      it('should not modify the vehicle', () => {
        const vehicle: VehicleInterface = { ...existingVehicle };

        createMockInvitation(vehicle, 'user@example.com', owner);

        expect(vehicle).toEqual(existingVehicle);
      });

    });

  });

});
