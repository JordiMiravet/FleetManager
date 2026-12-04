import { VehicleInterface } from '../../../vehicle/models/vehicle';
import { VehicleInvitation } from '../../models/invitation';
import { MOCK_INVITED_VEHICLES } from './invitation-data.mock';

export function addMockInvitedVehicle(
  vehicles: VehicleInterface[],
  invitation: VehicleInvitation,
  currentUserId?: string
): VehicleInterface[] {
  const invitedVehicle = MOCK_INVITED_VEHICLES.find(
    vehicle => vehicle._id === invitation.vehicleId
  );

  if (!invitedVehicle) return vehicles;
  if (vehicles.some(vehicle => vehicle._id === invitedVehicle._id)) return vehicles;

  return [
    ...vehicles,
    {
      ...invitedVehicle,
      users: [
        {
          userId: currentUserId ?? 'mock-user',
          email: invitation.invitedEmail,
        },
      ],
    },
  ];
}
