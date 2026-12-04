import { MOCK_VEHICLES } from '../../../vehicle/data-access/mocks/vehicle-data.mock';
import { VehicleInterface } from '../../../vehicle/models/vehicle';
import { VehicleInvitation } from '../../models/invitation';
import { MOCK_INVITATIONS, MOCK_INVITED_VEHICLES } from './invitation-data.mock';
import { addMockInvitedVehicle } from './invitation-mock.helpers';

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

    it('should not reuse the ids of the mock vehicles', () => {
      const vehicleIds = MOCK_VEHICLES.map(vehicle => vehicle._id);

      MOCK_INVITED_VEHICLES.forEach(vehicle => {
        expect(vehicleIds).not.toContain(vehicle._id);
      });
    });

    it('should not reuse the plates of the mock vehicles', () => {
      const plates = MOCK_VEHICLES.map(vehicle => vehicle.plate);

      MOCK_INVITED_VEHICLES.forEach(vehicle => {
        expect(plates).not.toContain(vehicle.plate);
      });
    });

  });

  describe('addMockInvitedVehicle', () => {

    const invitation = MOCK_INVITATIONS[0];
    const invitedVehicle = MOCK_INVITED_VEHICLES[0];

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

    it('should not add the vehicle when it is already in the list', () => {
      const vehicles = [{ ...invitedVehicle }];

      expect(addMockInvitedVehicle(vehicles, invitation, 'JordiTheBest')).toBe(vehicles);
    });

    it('should return the same list when the vehicle of the invitation is unknown', () => {
      const unknownInvitation: VehicleInvitation = { ...invitation, vehicleId: 'unknown' };
      const vehicles = [existingVehicle];

      expect(addMockInvitedVehicle(vehicles, unknownInvitation, 'JordiTheBest')).toBe(vehicles);
    });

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
