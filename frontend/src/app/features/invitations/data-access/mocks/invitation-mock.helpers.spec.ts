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

});
