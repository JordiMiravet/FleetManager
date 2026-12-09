import { VehicleInterface } from '../../../vehicle/models/vehicle';
import { InvitationStatus } from '../../enums/invitation-status.enum';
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

export function createMockInvitation(
  vehicle: VehicleInterface,
  invitedEmail: string,
  owner: { uid?: string; email?: string | null }
): VehicleInvitation {
  return {
    _id: crypto.randomUUID(),
    vehicleId: vehicle._id ?? '',
    vehicleName: vehicle.name,
    ownerId: owner.uid ?? 'mock-user',
    ownerEmail: owner.email ?? 'mock-user@fleetmanager.dev',
    invitedEmail,
    status: InvitationStatus.Pending,
    invitedAt: new Date().toISOString(),
  };
}
