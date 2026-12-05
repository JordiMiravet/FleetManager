import { VehicleInterface } from '../../../vehicle/models/vehicle';
import { InvitationStatus } from '../../enums/invitation-status.enum';
import { VehicleInvitation } from '../../models/invitation';

export const MOCK_INVITED_VEHICLES: VehicleInterface[] = [
    {
        _id: 'invited-1',
        name: 'Audi RS6',
        model: 'RS6 Avant Performance',
        plate: '2468-AUD',
        imageUrl: 'https://placehold.co/400x250?text=Audi+RS6',
        location: { lat: 41.3984, lng: 2.1741 },
        userId: 'owner-1',
        users: [],
    },
    {
        _id: 'invited-2',
        name: 'BMW M4',
        model: 'M4 Competition',
        plate: '1357-BMW',
        imageUrl: 'https://placehold.co/400x250?text=BMW+M4',
        location: { lat: 41.3926, lng: 2.1649 },
        userId: 'owner-2',
        users: [],
    },
];

export const MOCK_INVITATIONS: VehicleInvitation[] = [
    {
        _id: '1',
        vehicleId: 'invited-1',
        vehicleName: 'Audi RS6',
        ownerId: 'owner-1',
        ownerEmail: 'owner1@fleetmanager.dev',
        invitedEmail: 'you@fleetmanager.dev',
        status: InvitationStatus.Pending,
        invitedAt: '2026-08-10',
    },
    {
        _id: '2',
        vehicleId: 'invited-2',
        vehicleName: 'BMW M4',
        ownerId: 'owner-2',
        ownerEmail: 'owner2@fleetmanager.dev',
        invitedEmail: 'you@fleetmanager.dev',
        status: InvitationStatus.Pending,
        invitedAt: '2026-08-14',
    },
];