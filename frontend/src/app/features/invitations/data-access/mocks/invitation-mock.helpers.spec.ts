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

    });

    it('should not reuse the ids of the mock vehicles', () => {

    });

    it('should not reuse the plates of the mock vehicles', () => {

    });

  });

});
