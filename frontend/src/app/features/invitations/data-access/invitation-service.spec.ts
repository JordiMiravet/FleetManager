import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { environment } from '../../../../environments/environment';
import { AuthService } from '../../auth/data-access/auth-service';
import { DataSourceService } from '../../../core/services/data-source/data-source-service';
import { VehicleService } from '../../vehicle/data-access/vehicle-service';
import { VehicleInterface } from '../../vehicle/models/vehicle';
import { InvitationStatus } from '../enums/invitation-status.enum';
import { VehicleInvitation } from '../models/invitation';
import { InvitationService } from './invitation-service';
import { MOCK_INVITATIONS, MOCK_INVITED_VEHICLES } from './mocks/invitation-data.mock';

const API_URL = `${environment.apiUrl}/invitations`;

const buildInvitation = (
  id: string,
  status: InvitationStatus = InvitationStatus.Pending
): VehicleInvitation => ({
  _id: id,
  vehicleId: `vehicle-${id}`,
  vehicleName: `Vehicle ${id}`,
  ownerId: 'owner-1',
  ownerEmail: 'owner1@fleetmanager.dev',
  invitedEmail: 'you@fleetmanager.dev',
  status,
  invitedAt: '2026-08-10',
});

const firstInvitation = buildInvitation('1');
const secondInvitation = buildInvitation('2');
const pendingInvitations = [firstInvitation, secondInvitation];

const serverError = { status: 500, statusText: 'Internal Server Error' };
const notFoundError = { status: 404, statusText: 'Not Found' };

describe('InvitationService', () => {
  let httpMock: HttpTestingController;
  let dataSourceServiceMock: jasmine.SpyObj<DataSourceService>;

  const authServiceMock = {
    isLogged: signal(true),
    user: signal<{ uid: string } | null>({ uid: 'JordiTheBest' }),
  };

  const vehicleServiceMock = {
    vehicles: signal<VehicleInterface[]>([]),
    loadVehicles: jasmine.createSpy('loadVehicles'),
  };

  function createService(): InvitationService {
    const service = TestBed.inject(InvitationService);
    TestBed.tick();

    return service;
  }

  function createServiceWithInvitations(
    invitations: VehicleInvitation[] = pendingInvitations
  ): InvitationService {
    const service = createService();
    httpMock.expectOne(API_URL).flush(invitations);

    return service;
  }

  beforeEach(() => {
    authServiceMock.isLogged.set(true);
    authServiceMock.user.set({ uid: 'JordiTheBest' });
    vehicleServiceMock.vehicles.set([]);
    vehicleServiceMock.loadVehicles.calls.reset();

    dataSourceServiceMock = jasmine.createSpyObj<DataSourceService>('DataSourceService', ['isMock', 'reportApiFailure']);
    dataSourceServiceMock.isMock.and.returnValue(false);

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: authServiceMock },
        { provide: DataSourceService, useValue: dataSourceServiceMock },
        { provide: VehicleService, useValue: vehicleServiceMock },
      ]
    });

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('initial state', () => {

    it('should be created', () => {
      authServiceMock.isLogged.set(false);

      expect(createService()).toBeTruthy();
    });

    it('should have no invitations while the user is not logged', () => {
      authServiceMock.isLogged.set(false);

      expect(createService().invitations()).toEqual([]);
    });

  });

  describe('loading invitations', () => {

    it('should call GET /invitations when the user is logged', () => {
      createService();

      const req = httpMock.expectOne(API_URL);
      expect(req.request.method).toBe('GET');

      req.flush([]);
    });

    it('should store the invitations returned by the backend', () => {
      const service = createServiceWithInvitations();

      expect(service.invitations()).toEqual(pendingInvitations);
    });

    it('should not call the backend while the user is not logged', () => {
      authServiceMock.isLogged.set(false);

      createService();

      expect(httpMock.match(API_URL)).toHaveSize(0);
    });

    it('should load the invitations when the user logs in', () => {
      authServiceMock.isLogged.set(false);
      const service = createService();

      authServiceMock.isLogged.set(true);
      TestBed.tick();
      httpMock.expectOne(API_URL).flush(pendingInvitations);

      expect(service.invitations()).toEqual(pendingInvitations);
    });

    it('should clear the invitations when the user logs out', () => {
      const service = createServiceWithInvitations();

      authServiceMock.isLogged.set(false);
      TestBed.tick();

      expect(service.invitations()).toEqual([]);
    });

    it('should not keep the invitations of the previous user when logging in again', () => {
      const service = createServiceWithInvitations([firstInvitation]);

      authServiceMock.isLogged.set(false);
      TestBed.tick();
      authServiceMock.isLogged.set(true);
      TestBed.tick();

      expect(service.invitations()).toEqual([]);

      httpMock.expectOne(API_URL).flush([secondInvitation]);

      expect(service.invitations()).toEqual([secondInvitation]);
    });

    it('should reload the invitations when loadInvitations is called', () => {
      const service = createServiceWithInvitations([firstInvitation]);

      service.loadInvitations();
      httpMock.expectOne(API_URL).flush([secondInvitation]);

      expect(service.invitations()).toEqual([secondInvitation]);
    });

    it('should not reload the invitations when the logged state does not change', () => {
      const service = createServiceWithInvitations();

      authServiceMock.isLogged.set(true);
      TestBed.tick();

      expect(httpMock.match(API_URL)).toHaveSize(0);
      expect(service.invitations()).toEqual(pendingInvitations);
    });

  });

  describe('loading invitations (mock)', () => {

    it('should load the mock invitations without calling the backend', () => {
      dataSourceServiceMock.isMock.and.returnValue(true);

      const service = createService();

      expect(service.invitations()).toEqual(MOCK_INVITATIONS);
      expect(httpMock.match(API_URL)).toHaveSize(0);
    });

    it('should load the mock invitations when the user logs in', () => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      authServiceMock.isLogged.set(false);
      const service = createService();

      authServiceMock.isLogged.set(true);
      TestBed.tick();

      expect(service.invitations()).toEqual(MOCK_INVITATIONS);
    });

    it('should clear the mock invitations when the user logs out', () => {
      dataSourceServiceMock.isMock.and.returnValue(true);
      const service = createService();

      authServiceMock.isLogged.set(false);
      TestBed.tick();

      expect(service.invitations()).toEqual([]);
    });

  });

  describe('loading invitations (fallback on API failure)', () => {

    let consoleSpy: jasmine.Spy;

    beforeEach(() => {
      consoleSpy = spyOn(console, 'error');
    });

    it('should call reportApiFailure when the backend request fails', () => {
      createService();

      httpMock.expectOne(API_URL).flush({ message: 'Server error' }, serverError);

      expect(dataSourceServiceMock.reportApiFailure).toHaveBeenCalled();
    });

    it('should load the mock invitations when the backend request fails', () => {
      const service = createService();

      httpMock.expectOne(API_URL).flush({ message: 'Server error' }, serverError);

      expect(service.invitations()).toEqual(MOCK_INVITATIONS);
    });

    it('should log the error when the backend request fails', () => {
      createService();

      httpMock.expectOne(API_URL).flush({ message: 'Server error' }, serverError);

      expect(consoleSpy).toHaveBeenCalledWith('Load invitations error', jasmine.anything());
    });

  });

  describe('pending invitations', () => {

    const mixedInvitations = [
      firstInvitation,
      buildInvitation('3', InvitationStatus.Accepted),
      secondInvitation,
      buildInvitation('4', InvitationStatus.Declined),
    ];

    it('should only include invitations with pending status', () => {
      const service = createServiceWithInvitations(mixedInvitations);

      expect(service.pendingInvitations()).toEqual([firstInvitation, secondInvitation]);
    });

    it('should count only the pending invitations', () => {
      const service = createServiceWithInvitations(mixedInvitations);

      expect(service.pendingCount()).toBe(2);
    });

    it('should be empty when there are no invitations', () => {
      const service = createServiceWithInvitations([]);

      expect(service.pendingInvitations()).toEqual([]);
      expect(service.pendingCount()).toBe(0);
    });

  });

  describe('acceptInvitation', () => {

    it('should call POST /invitations/:id/accept', () => {
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');

      const req = httpMock.expectOne(`${API_URL}/1/accept`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});

      req.flush({ ...firstInvitation, status: InvitationStatus.Accepted });
    });

    it('should remove the accepted invitation from the list', () => {
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ ...firstInvitation, status: InvitationStatus.Accepted });

      expect(service.invitations().some(invitation => invitation._id === '1')).toBeFalse();
    });

    it('should not modify the other invitations', () => {
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ ...firstInvitation, status: InvitationStatus.Accepted });

      expect(service.invitations()).toEqual([secondInvitation]);
    });

    it('should reload the vehicles after accepting', () => {
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ ...firstInvitation, status: InvitationStatus.Accepted });

      expect(vehicleServiceMock.loadVehicles).toHaveBeenCalledTimes(1);
    });

    it('should keep the invitation and not reload the vehicles when the request fails', () => {
      spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ message: 'Server error' }, serverError);

      expect(service.invitations()).toEqual(pendingInvitations);
      expect(vehicleServiceMock.loadVehicles).not.toHaveBeenCalled();
    });

    it('should log the error when the request fails', () => {
      const consoleSpy = spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ message: 'Server error' }, serverError);

      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should remove the invitation when it no longer exists and not reload the vehicles', () => {
      spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ message: 'Invitation not found' }, notFoundError);

      expect(service.invitations()).toEqual([secondInvitation]);
      expect(vehicleServiceMock.loadVehicles).not.toHaveBeenCalled();
    });

    it('should decrease the pending count after accepting', () => {
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ ...firstInvitation, status: InvitationStatus.Accepted });

      expect(service.pendingCount()).toBe(1);
    });

    it('should log the error when the invitation no longer exists', () => {
      const consoleSpy = spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.acceptInvitation('1');
      httpMock.expectOne(`${API_URL}/1/accept`).flush({ message: 'Invitation not found' }, notFoundError);

      expect(consoleSpy).toHaveBeenCalledTimes(1);
    });

  });

  describe('acceptInvitation (mock)', () => {

    const mockInvitation = MOCK_INVITATIONS[0];
    const invitedVehicle = MOCK_INVITED_VEHICLES[0];

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
    });

    it('should not call the backend', () => {
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(httpMock.match(`${API_URL}/${mockInvitation._id}/accept`)).toHaveSize(0);
    });

    it('should remove the accepted invitation from the list', () => {
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(service.invitations().some(invitation => invitation._id === mockInvitation._id)).toBeFalse();
      expect(service.invitations()).toHaveSize(MOCK_INVITATIONS.length - 1);
    });

    it('should add the vehicle of the invitation to the vehicle list', () => {
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(vehicleServiceMock.vehicles().map(vehicle => vehicle._id)).toEqual([invitedVehicle._id]);
    });

    it('should add the current user to the users of the added vehicle', () => {
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(vehicleServiceMock.vehicles()[0].users).toEqual([
        { userId: 'JordiTheBest', email: mockInvitation.invitedEmail },
      ]);
    });

    it('should not reload the vehicles', () => {
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(vehicleServiceMock.loadVehicles).not.toHaveBeenCalled();
    });

    it('should do nothing when the id does not match any invitation', () => {
      const service = createService();

      service.acceptInvitation('non-existent-id');

      expect(service.invitations()).toEqual(MOCK_INVITATIONS);
      expect(vehicleServiceMock.vehicles()).toEqual([]);
    });

    it('should not add the vehicle twice when the invitation is accepted twice', () => {
      const service = createService();

      service.acceptInvitation(mockInvitation._id);
      service.acceptInvitation(mockInvitation._id);

      expect(vehicleServiceMock.vehicles()).toHaveSize(1);
    });

    it('should use the mock user when there is no current user', () => {
      authServiceMock.user.set(null);
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(vehicleServiceMock.vehicles()[0].users).toEqual([
        { userId: 'mock-user', email: mockInvitation.invitedEmail },
      ]);
    });

    it('should not modify the mock invitations data', () => {
      const originalLength = MOCK_INVITATIONS.length;
      const service = createService();

      service.acceptInvitation(mockInvitation._id);

      expect(MOCK_INVITATIONS).toHaveSize(originalLength);
    });

  });

  describe('declineInvitation', () => {

    it('should call POST /invitations/:id/decline', () => {
      const service = createServiceWithInvitations();

      service.declineInvitation('1');

      const req = httpMock.expectOne(`${API_URL}/1/decline`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});

      req.flush({ ...firstInvitation, status: InvitationStatus.Declined });
    });

    it('should remove the declined invitation from the list', () => {
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ ...firstInvitation, status: InvitationStatus.Declined });

      expect(service.invitations().some(invitation => invitation._id === '1')).toBeFalse();
    });

    it('should not modify the other invitations', () => {
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ ...firstInvitation, status: InvitationStatus.Declined });

      expect(service.invitations()).toEqual([secondInvitation]);
    });

    it('should not reload the vehicles', () => {
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ ...firstInvitation, status: InvitationStatus.Declined });

      expect(vehicleServiceMock.loadVehicles).not.toHaveBeenCalled();
    });

    it('should keep the invitation when the request fails', () => {
      spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ message: 'Server error' }, serverError);

      expect(service.invitations()).toEqual(pendingInvitations);
    });

    it('should remove the invitation when it no longer exists', () => {
      spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ message: 'Invitation not found' }, notFoundError);

      expect(service.invitations()).toEqual([secondInvitation]);
    });

    it('should decrease the pending count after declining', () => {
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ ...firstInvitation, status: InvitationStatus.Declined });

      expect(service.pendingCount()).toBe(1);
    });

    it('should log the error when the request fails', () => {
      const consoleSpy = spyOn(console, 'error');
      const service = createServiceWithInvitations();

      service.declineInvitation('1');
      httpMock.expectOne(`${API_URL}/1/decline`).flush({ message: 'Server error' }, serverError);

      expect(consoleSpy).toHaveBeenCalledTimes(1);
      expect(service.invitations()).toEqual(pendingInvitations);
    });

  });

  describe('declineInvitation (mock)', () => {

    const mockInvitation = MOCK_INVITATIONS[0];

    beforeEach(() => {
      dataSourceServiceMock.isMock.and.returnValue(true);
    });

    it('should not call the backend', () => {
      const service = createService();

      service.declineInvitation(mockInvitation._id);

      expect(httpMock.match(`${API_URL}/${mockInvitation._id}/decline`)).toHaveSize(0);
    });

    it('should remove the declined invitation from the list', () => {
      const service = createService();

      service.declineInvitation(mockInvitation._id);

      expect(service.invitations().some(invitation => invitation._id === mockInvitation._id)).toBeFalse();
    });

    it('should not add any vehicle to the vehicle list', () => {
      const service = createService();

      service.declineInvitation(mockInvitation._id);

      expect(vehicleServiceMock.vehicles()).toEqual([]);
    });

    it('should do nothing when the id does not match any invitation', () => {
      const service = createService();

      service.declineInvitation('non-existent-id');

      expect(service.invitations()).toEqual(MOCK_INVITATIONS);
    });

    it('should keep the other invitations', () => {
      const service = createService();

      service.declineInvitation(mockInvitation._id);

      expect(service.invitations()).toEqual(
        MOCK_INVITATIONS.filter(invitation => invitation._id !== mockInvitation._id)
      );
    });

    it('should not modify the mock invitations data', () => {
      const originalLength = MOCK_INVITATIONS.length;
      const service = createService();

      service.declineInvitation(mockInvitation._id);

      expect(MOCK_INVITATIONS).toHaveSize(originalLength);
    });

  });

});
