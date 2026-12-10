import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Auth } from '@angular/fire/auth';
import { environment } from '../../../../environments/environment';

import { VehicleService } from './vehicle-service';
import { VehicleInterface } from '../models/vehicle';
import { DataSourceService } from '../../../core/services/data-source/data-source-service';
import { InvitationStatus } from '../../invitations/enums/invitation-status.enum';
import { VehicleInvitation } from '../../invitations/models/invitation';

const API_URL = `${environment.apiUrl}/vehicles`;

// Auth mock

const authMock = {
  currentUser: {
    uid: 'JordiTheBest',
    getIdToken: () => Promise.resolve('Mytoken')
  }
};

// Vehicle mocks

const ferrariMock: VehicleInterface = {
  _id: '1',
  name: 'Ferrari',
  model: 'F8 Tributo',
  plate: 'F123',
  location: {
    lat: 41,
    lng: 2
  }
};

const paganiMock: VehicleInterface = {
  _id: '2',
  name: 'Pagani',
  model: 'Huayra',
  plate: 'P456',
  location: {
    lat: 42,
    lng: 3
  }
};

const vehiclesMock: VehicleInterface[] = [ferrariMock, paganiMock];

// Invitation mocks

const pendingInvitationMock: VehicleInvitation = {
  _id: 'invitation-1',
  vehicleId: '1',
  vehicleName: 'Ferrari',
  ownerId: 'JordiTheBest',
  ownerEmail: 'jordi@test.com',
  invitedEmail: 'test@test.com',
  status: InvitationStatus.Pending,
  invitedAt: '2026-08-10'
};

describe('VehicleService', () => {
  let service: VehicleService;
  let httpMock: HttpTestingController;
  let dataSourceServiceMock: jasmine.SpyObj<DataSourceService>;

  beforeEach(() => {
    dataSourceServiceMock = jasmine.createSpyObj<DataSourceService>('DataSourceService', ['isMock', 'reportApiFailure']);
    dataSourceServiceMock.isMock.and.returnValue(false);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: Auth, useValue: authMock },
        { provide: DataSourceService, useValue: dataSourceServiceMock },
      ]
    });
    service = TestBed.inject(VehicleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function loadMockVehicles(vehicles: VehicleInterface[] = vehiclesMock): void {
    service.vehicles.set(vehicles);
  }

  describe('Service creation', () => {

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

  });

  describe('Initial state', () => {

    it('should initialize vehicles signal as empty array', () => {
      expect(service.vehicles()).toEqual([]);
    });

  });

  describe('loadVehicles', () => {

    it('should call GET /vehicles endpoint', () => {
      service.loadVehicles();

      const req = httpMock.expectOne(API_URL);
      expect(req.request.method).toBe('GET');

      req.flush([]);
    });

    it('should update vehicles signal with response data', () => {
      service.loadVehicles();

      const req = httpMock.expectOne(API_URL);
      req.flush(vehiclesMock);

      expect(service.vehicles()).toEqual(vehiclesMock);
    });

  });

  describe('loadVehicles (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
    });

    it('should load mock vehicles when useMock is true', () => {
      service.loadVehicles();

      expect(service.vehicles().length).toBeGreaterThan(0);
      expect(httpMock.match(API_URL)).toHaveSize(0);
    });

    it('should assign current user uid to mock vehicles', () => {
      service.loadVehicles();

      const vehicles = service.vehicles();
      vehicles.forEach(v => {
        expect(v.userId).toBe('JordiTheBest');
      });
    });

  });

  describe('loadVehicles (fallback on API failure)', () => {

    it('should call reportApiFailure when the backend request fails', () => {
      service.loadVehicles();

      const req = httpMock.expectOne(API_URL);
      req.flush(
        { message: 'Server error' },
        { status: 500, statusText: 'Internal Server Error' }
      );

      expect(dataSourceServiceMock.reportApiFailure).toHaveBeenCalled();
    });

    it('should load mock vehicles into the signal when the backend request fails', () => {
      service.loadVehicles();

      const req = httpMock.expectOne(API_URL);
      req.flush(
        { message: 'Server error' },
        { status: 500, statusText: 'Internal Server Error' }
      );

      expect(service.vehicles().length).toBeGreaterThan(0);
    });

  });

  describe('addVehicle', () => {

    it('should call POST /vehicles endpoint with vehicle payload', () => {
      service.addVehicle(ferrariMock);

      const req = httpMock.expectOne(API_URL);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(ferrariMock);

      req.flush(ferrariMock);
    });

    it('should append created vehicle returned by backend to vehicles signal', () => {
      loadMockVehicles([ferrariMock]);

      const newVehicle: VehicleInterface = {
        name: 'Pagani',
        model: 'Huayra',
        plate: 'P456',
        location: {
          lat: 42,
          lng: 3
        }
      };

      service.addVehicle(newVehicle);

      const req = httpMock.expectOne(API_URL);
      expect(req.request.body).toEqual(newVehicle);

      const vehicleResponse: VehicleInterface = { ...newVehicle, _id: '2' };
      req.flush(vehicleResponse);

      expect(service.vehicles()).toEqual([ferrariMock, vehicleResponse]);
      expect(service.vehicles()).toHaveSize(2);
    });

  });

  describe('addVehicle (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock]);
    });

    it('should add vehicle to signal without HTTP call when useMock is true', () => {
      service.addVehicle(paganiMock);

      expect(service.vehicles()).toHaveSize(2);
      expect(httpMock.match(API_URL)).toHaveSize(0);
    });

    it('should assign current user uid to new mock vehicle', () => {
      service.addVehicle(paganiMock);

      const added = service.vehicles().find(v => v.plate === paganiMock.plate);
      expect(added?.userId).toBe('JordiTheBest');
    });

  });

  describe('updateVehicle', () => {

    it('should call PUT /vehicles/:id with updated vehicle data', () => {
      loadMockVehicles([ferrariMock]);

      const updatedVehicle: VehicleInterface = { ...ferrariMock, model: 'F8 Spider' };
      service.updateVehicle(ferrariMock, updatedVehicle);

      const req = httpMock.expectOne(`${API_URL}/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(updatedVehicle);

      req.flush(updatedVehicle);
    });

    it('should replace updated vehicle in vehicles signal', () => {
      loadMockVehicles();

      const newVehicle: VehicleInterface = { ...ferrariMock, plate: '111X' };
      service.updateVehicle(ferrariMock, newVehicle);

      const req = httpMock.expectOne(`${API_URL}/1`);
      req.flush(newVehicle);

      expect(service.vehicles()).toEqual([newVehicle, paganiMock]);
    });

  });

  describe('updateVehicle (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock]);
    });

    it('should update vehicle in signal without HTTP call when useMock is true', () => {
      const updatedVehicle: VehicleInterface = { ...ferrariMock, model: 'F8 Spider' };
      service.updateVehicle(ferrariMock, updatedVehicle);

      expect(service.vehicles()[0].model).toBe('F8 Spider');
      expect(httpMock.match(`${API_URL}/1`)).toHaveSize(0);
    });

  });

  describe('updateVehicleLocation', () => {

    it('should call PUT /vehicles/:id with location payload', () => {
      loadMockVehicles([ferrariMock]);
      service.updateVehicleLocation(ferrariMock, { lat: 42, lng: 3 });

      const req = httpMock.expectOne(`${API_URL}/1`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ location: { lat: 42, lng: 3 } });

      req.flush({ ...ferrariMock, location: { lat: 42, lng: 3 } });

      expect(service.vehicles()[0].location).toEqual({ lat: 42, lng: 3 });
    });

    it('should update only the location of the vehicle in vehicles signal', () => {
      loadMockVehicles([ferrariMock]);
      service.updateVehicleLocation(ferrariMock, { lat: 42, lng: 3 });

      const req = httpMock.expectOne(`${API_URL}/1`);
      req.flush({ ...ferrariMock, location: { lat: 42, lng: 3 } });

      expect(service.vehicles()).toHaveSize(1);
      expect(service.vehicles()[0]._id).toBe('1');
      expect(service.vehicles()[0].name).toBe('Ferrari');
    });

  });

  describe('updateVehicleLocation (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock]);
    });

    it('should update vehicle location in signal without HTTP call when useMock is true', () => {
      service.updateVehicleLocation(ferrariMock, { lat: 99, lng: 88 });

      expect(service.vehicles()[0].location).toEqual({ lat: 99, lng: 88 });
      expect(httpMock.match(`${API_URL}/1`)).toHaveSize(0);
    });

  });

  describe('deleteVehicle', () => {

    it('should call DELETE /vehicles/:id endpoint', () => {
      loadMockVehicles([ferrariMock]);
      service.deleteVehicle(ferrariMock);

      const req = httpMock.expectOne(`${API_URL}/1`);
      expect(req.request.method).toBe('DELETE');
      expect(req.request.body).toBeNull();

      req.flush(null);

      expect(service.vehicles()).toEqual([]);
    });

    it('should remove deleted vehicle from vehicles signal', () => {
      loadMockVehicles();
      service.deleteVehicle(ferrariMock);

      const req = httpMock.expectOne(`${API_URL}/1`);
      req.flush(null);

      expect(service.vehicles()).toHaveSize(1);
      expect(service.vehicles()[0]._id).toBe('2');
      expect(service.vehicles()[0].name).toBe('Pagani');
    });

  });

  describe('deleteVehicle (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock, paganiMock]);
    });

    it('should remove vehicle from signal without HTTP call when useMock is true', () => {
      service.deleteVehicle(ferrariMock);

      expect(service.vehicles()).toHaveSize(1);
      expect(service.vehicles()[0]._id).toBe('2');
      expect(httpMock.match(`${API_URL}/1`)).toHaveSize(0);
    });

  });

  describe('inviteUser', () => {

    const invitationMock: VehicleInvitation = {
      _id: 'invitation-1',
      vehicleId: '1',
      vehicleName: 'Ferrari',
      ownerId: 'JordiTheBest',
      ownerEmail: 'jordi@test.com',
      invitedEmail: 'test@test.com',
      status: InvitationStatus.Pending,
      invitedAt: '2026-08-10'
    };

    it('should call POST /vehicles/:id/invitations with email payload', () => {
      loadMockVehicles([ferrariMock]);
      service.inviteUser('1', 'test@test.com').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/invitations`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email: 'test@test.com' });

      req.flush(invitationMock);
    });

    it('should emit the invitation returned by the backend', () => {
      let result: VehicleInvitation | undefined;
      service.inviteUser('1', 'test@test.com').subscribe(invitation => result = invitation);

      httpMock.expectOne(`${API_URL}/1/invitations`).flush(invitationMock);

      expect(result).toEqual(invitationMock);
    });

    it('should not call the direct sharing endpoint', () => {
      service.inviteUser('1', 'test@test.com').subscribe();

      expect(httpMock.match(`${API_URL}/1/users`)).toHaveSize(0);

      httpMock.expectOne(`${API_URL}/1/invitations`).flush(invitationMock);
    });

    it('should not modify the vehicles signal', () => {
      loadMockVehicles([ferrariMock]);
      service.inviteUser('1', 'test@test.com').subscribe();

      httpMock.expectOne(`${API_URL}/1/invitations`).flush(invitationMock);

      expect(service.vehicles()).toEqual([ferrariMock]);
    });

    it('should propagate the error of the backend', () => {
      let status: number | undefined;
      service.inviteUser('1', 'test@test.com').subscribe({
        error: (error: { status: number }) => status = error.status
      });

      httpMock.expectOne(`${API_URL}/1/invitations`).flush(
        { message: 'User not found with this email' },
        { status: 404, statusText: 'Not Found' }
      );

      expect(status).toBe(404);
    });

  });

  describe('inviteUser (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock]);
    });

    it('should not call the backend', () => {
      service.inviteUser('1', 'test@test.com').subscribe();

      expect(httpMock.match(`${API_URL}/1/invitations`)).toHaveSize(0);
    });

    it('should emit a pending invitation for the vehicle', () => {
      let result: VehicleInvitation | undefined;
      service.inviteUser('1', 'test@test.com').subscribe(invitation => result = invitation);

      expect(result).toEqual(jasmine.objectContaining({
        vehicleId: '1',
        vehicleName: 'Ferrari',
        ownerId: 'JordiTheBest',
        invitedEmail: 'test@test.com',
        status: InvitationStatus.Pending
      }));
    });

    it('should not modify the vehicles signal', () => {
      service.inviteUser('1', 'test@test.com').subscribe();

      expect(service.vehicles()).toEqual([ferrariMock]);
    });

    it('should fail with a not found error when the vehicle is not in the list', () => {
      let status: number | undefined;
      let message: string | undefined;

      service.inviteUser('unknown', 'test@test.com').subscribe({
        error: (error: { status: number; error: { message: string } }) => {
          status = error.status;
          message = error.error.message;
        }
      });

      expect(status).toBe(404);
      expect(message).toBe('Vehicle not found');
    });

  });

  describe('inviteUser (mock) pending invitations', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock, paganiMock]);
    });

    it('should fail with a conflict when the email already has a pending invitation for the vehicle', () => {
      let status: number | undefined;
      let message: string | undefined;

      service.inviteUser('1', 'test@test.com').subscribe();
      service.inviteUser('1', 'test@test.com').subscribe({
        error: (error: { status: number; error: { message: string } }) => {
          status = error.status;
          message = error.error.message;
        }
      });

      expect(status).toBe(409);
      expect(message).toBe('This user already has a pending invitation for this vehicle');
    });

    it('should allow inviting the same email to another vehicle', () => {
      let failed = false;

      service.inviteUser('1', 'test@test.com').subscribe();
      service.inviteUser('2', 'test@test.com').subscribe({ error: () => failed = true });

      expect(failed).toBeFalse();
    });

    it('should allow inviting different emails to the same vehicle', () => {
      let failed = false;

      service.inviteUser('1', 'first@test.com').subscribe();
      service.inviteUser('1', 'second@test.com').subscribe({ error: () => failed = true });

      expect(failed).toBeFalse();
    });

  });

  describe('getVehicleInvitations', () => {

    it('should call GET /vehicles/:id/invitations', () => {
      service.getVehicleInvitations('1').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/invitations`);
      expect(req.request.method).toBe('GET');

      req.flush([]);
    });

    it('should emit the invitations returned by the backend', () => {
      let result: VehicleInvitation[] | undefined;
      service.getVehicleInvitations('1').subscribe(invitations => result = invitations);

      httpMock.expectOne(`${API_URL}/1/invitations`).flush([pendingInvitationMock]);

      expect(result).toEqual([pendingInvitationMock]);
    });

    it('should not modify the vehicles signal', () => {
      loadMockVehicles([ferrariMock]);
      service.getVehicleInvitations('1').subscribe();

      httpMock.expectOne(`${API_URL}/1/invitations`).flush([pendingInvitationMock]);

      expect(service.vehicles()).toEqual([ferrariMock]);
    });

    it('should propagate the error of the backend', () => {
      let status: number | undefined;
      service.getVehicleInvitations('1').subscribe({
        error: (error: { status: number }) => status = error.status
      });

      httpMock.expectOne(`${API_URL}/1/invitations`).flush(
        { message: 'Only the owner can manage the invitations of the vehicle' },
        { status: 403, statusText: 'Forbidden' }
      );

      expect(status).toBe(403);
    });

  });

  describe('getVehicleInvitations (mock)', () => {

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock, paganiMock]);
    });

    const invitedEmails = (vehicleId: string): string[] => {
      let result: VehicleInvitation[] = [];
      service.getVehicleInvitations(vehicleId).subscribe(invitations => result = invitations);

      return result.map(invitation => invitation.invitedEmail);
    };

    it('should not call the backend', () => {
      service.getVehicleInvitations('1').subscribe();

      expect(httpMock.match(`${API_URL}/1/invitations`)).toHaveSize(0);
    });

    it('should emit an empty list when nobody was invited', () => {
      expect(invitedEmails('1')).toEqual([]);
    });

    it('should emit only the invitations created for that vehicle', () => {
      service.inviteUser('1', 'first@test.com').subscribe();
      service.inviteUser('2', 'second@test.com').subscribe();

      expect(invitedEmails('1')).toEqual(['first@test.com']);
    });

    it('should emit the newest invitation first', () => {
      service.inviteUser('1', 'first@test.com').subscribe();
      service.inviteUser('1', 'second@test.com').subscribe();

      expect(invitedEmails('1')).toEqual(['second@test.com', 'first@test.com']);
    });

  });

  describe('cancelInvitation', () => {

    it('should call DELETE /vehicles/:id/invitations/:invitationId', () => {
      service.cancelInvitation('1', 'invitation-1').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/invitations/invitation-1`);
      expect(req.request.method).toBe('DELETE');

      req.flush(pendingInvitationMock);
    });

    it('should emit the cancelled invitation returned by the backend', () => {
      let result: VehicleInvitation | undefined;
      service.cancelInvitation('1', 'invitation-1').subscribe(invitation => result = invitation);

      httpMock.expectOne(`${API_URL}/1/invitations/invitation-1`).flush(pendingInvitationMock);

      expect(result).toEqual(pendingInvitationMock);
    });

    it('should not modify the vehicles signal', () => {
      loadMockVehicles([ferrariMock]);
      service.cancelInvitation('1', 'invitation-1').subscribe();

      httpMock.expectOne(`${API_URL}/1/invitations/invitation-1`).flush(pendingInvitationMock);

      expect(service.vehicles()).toEqual([ferrariMock]);
    });

    it('should propagate the error of the backend', () => {
      let status: number | undefined;
      service.cancelInvitation('1', 'invitation-1').subscribe({
        error: (error: { status: number }) => status = error.status
      });

      httpMock.expectOne(`${API_URL}/1/invitations/invitation-1`).flush(
        { message: 'Invitation not found' },
        { status: 404, statusText: 'Not Found' }
      );

      expect(status).toBe(404);
    });

  });

  describe('cancelInvitation (mock)', () => {

    let invitation: VehicleInvitation;

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([ferrariMock, paganiMock]);
      service.inviteUser('1', 'test@test.com').subscribe(created => invitation = created);
    });

    const pendingIds = (vehicleId: string): string[] => {
      let result: VehicleInvitation[] = [];
      service.getVehicleInvitations(vehicleId).subscribe(invitations => result = invitations);

      return result.map(item => item._id);
    };

    const failureOf = (vehicleId: string, invitationId: string): { status?: number; message?: string } => {
      const failure: { status?: number; message?: string } = {};

      service.cancelInvitation(vehicleId, invitationId).subscribe({
        error: (error: { status: number; error: { message: string } }) => {
          failure.status = error.status;
          failure.message = error.error.message;
        }
      });

      return failure;
    };

    it('should not call the backend', () => {
      service.cancelInvitation('1', invitation._id).subscribe();

      expect(httpMock.match(`${API_URL}/1/invitations/${invitation._id}`)).toHaveSize(0);
    });

    it('should emit the cancelled invitation', () => {
      let result: VehicleInvitation | undefined;
      service.cancelInvitation('1', invitation._id).subscribe(cancelled => result = cancelled);

      expect(result).toEqual(invitation);
    });

    it('should remove the invitation from the pending list', () => {
      service.cancelInvitation('1', invitation._id).subscribe();

      expect(pendingIds('1')).toEqual([]);
    });

    it('should keep the other invitations', () => {
      let other: VehicleInvitation | undefined;
      service.inviteUser('1', 'other@test.com').subscribe(created => other = created);

      service.cancelInvitation('1', invitation._id).subscribe();

      expect(pendingIds('1')).toEqual([other!._id]);
    });

    it('should fail with a not found error when the invitation does not exist', () => {
      expect(failureOf('1', 'unknown')).toEqual({ status: 404, message: 'Invitation not found' });
    });

    it('should fail with a not found error when the invitation belongs to another vehicle', () => {
      expect(failureOf('2', invitation._id)).toEqual({ status: 404, message: 'Invitation not found' });
      expect(pendingIds('1')).toEqual([invitation._id]);
    });

  });

  describe('removeUserFromVehicle', () => {

    const vehicleWithUsers: VehicleInterface = {
      ...ferrariMock,
      users: [
        { userId: 'JordiTheBest', email: 'jordi@test.com' },
        { userId: 'other-user', email: 'other@test.com' }
      ]
    };

    it('should call DELETE /vehicles/:id/users/:userId', () => {
      loadMockVehicles([vehicleWithUsers]);
      service.removeUserFromVehicle('1', 'other-user').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/users/other-user`);
      expect(req.request.method).toBe('DELETE');

      req.flush(null);
    });

    it('should remove vehicle from signal when removed user is current user', () => {
      loadMockVehicles([vehicleWithUsers]);
      service.removeUserFromVehicle('1', 'JordiTheBest').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/users/JordiTheBest`);
      req.flush(null);

      expect(service.vehicles()).toEqual([]);
    });

    it('should remove only the user from vehicle when removed user is not current user', () => {
      loadMockVehicles([vehicleWithUsers]);
      service.removeUserFromVehicle('1', 'other-user').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/users/other-user`);
      req.flush(null);

      expect(service.vehicles()).toHaveSize(1);
      expect(service.vehicles()[0].users).toEqual([
        { userId: 'JordiTheBest', email: 'jordi@test.com' }
      ]);
    });

    it('should not modify other vehicles', () => {
      loadMockVehicles([vehicleWithUsers, paganiMock]);
      service.removeUserFromVehicle('1', 'other-user').subscribe();

      const req = httpMock.expectOne(`${API_URL}/1/users/other-user`);
      req.flush(null);

      expect(service.vehicles()[1]).toEqual(paganiMock);
    });

  });

  describe('removeUserFromVehicle (mock)', () => {

    const vehicleWithUsers: VehicleInterface = {
      ...ferrariMock,
      users: [
        { userId: 'JordiTheBest', email: 'jordi@test.com' },
        { userId: 'other-user', email: 'other@test.com' }
      ]
    };

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      service.vehicles.set([vehicleWithUsers, paganiMock]);
    });

    it('should not call the backend', () => {
      service.removeUserFromVehicle('1', 'other-user').subscribe();

      expect(httpMock.match(`${API_URL}/1/users/other-user`)).toHaveSize(0);
    });

    it('should emit and complete', () => {
      let completed = false;
      service.removeUserFromVehicle('1', 'other-user').subscribe({ complete: () => completed = true });

      expect(completed).toBeTrue();
    });

    it('should remove only the user from vehicle when removed user is not current user', () => {
      service.removeUserFromVehicle('1', 'other-user').subscribe();

      expect(service.vehicles()).toHaveSize(2);
      expect(service.vehicles()[0].users).toEqual([
        { userId: 'JordiTheBest', email: 'jordi@test.com' }
      ]);
    });

    it('should remove vehicle from signal when removed user is current user', () => {
      service.removeUserFromVehicle('1', 'JordiTheBest').subscribe();

      expect(service.vehicles()).toEqual([paganiMock]);
    });

    it('should not modify other vehicles', () => {
      service.removeUserFromVehicle('1', 'other-user').subscribe();

      expect(service.vehicles()[1]).toEqual(paganiMock);
    });

  });

});
