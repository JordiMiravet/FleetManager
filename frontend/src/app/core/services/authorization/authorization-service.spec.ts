import { TestBed } from '@angular/core/testing';
import { Auth } from '@angular/fire/auth';

import { AuthorizationService } from './authorization-service';
import { VehicleInterface } from '../../../features/vehicle/models/vehicle';

describe('AuthorizationService', () => {
  let service: AuthorizationService;

  let authMock: {
    currentUser: {
      uid: string;
      getIdToken: () => Promise<string>;
    } | null;
  };

  const buildVehicle = (userId?: string): VehicleInterface => ({
    name: 'Ferrari',
    model: 'F8',
    plate: '12345XC',
    userId,
  });

  beforeEach(() => {
    authMock = {
      currentUser: {
        uid: 'JordiTheBest',
        getIdToken: () => Promise.resolve('MyToken'),
      },
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: authMock },
      ],
    });

    service = TestBed.inject(AuthorizationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('isOwner', () => {

    it('should return true when the current user owns the vehicle', () => {
      const vehicle = buildVehicle(authMock.currentUser!.uid);

      expect(service.isOwner(vehicle)).toBeTrue();
    });

    it('should return false when the current user does not own the vehicle', () => {
      const vehicle = buildVehicle('another-user');

      expect(service.isOwner(vehicle)).toBeFalse();
    });

    it('should return false when vehicle is null', () => {
      expect(service.isOwner(null)).toBeFalse();
    });

    it('should return false when there is no authenticated user', () => {
      authMock.currentUser = null;

      const vehicle = buildVehicle('vehicle-owner');

      expect(service.isOwner(vehicle)).toBeFalse();
    });

  });

  describe('canRemove', () => {

    it('should return true when the current user owns the vehicle', () => {
      const vehicle = buildVehicle(authMock.currentUser!.uid);

      expect(service.canRemove(vehicle, 'another-user')).toBeTrue();
    });

    it('should return true when the current user matches the provided user id', () => {
      const vehicle = buildVehicle('vehicle-owner');

      expect(service.canRemove(vehicle, authMock.currentUser!.uid)).toBeTrue();
    });

    it('should return false when the current user is not allowed to remove the vehicle', () => {
      const vehicle = buildVehicle('vehicle-owner');

      expect(service.canRemove(vehicle, 'another-user')).toBeFalse();
    });

    it('should return false when vehicle is null', () => {
      expect(service.canRemove(null, authMock.currentUser!.uid)).toBeFalse();
    });

    it('should return false when there is no authenticated user', () => {
      authMock.currentUser = null;

      const vehicle = buildVehicle('vehicle-owner');

      expect(service.canRemove(vehicle, 'another-user')).toBeFalse();
    });

    it('should return true when the owner removes themselves', () => {
      const uid = authMock.currentUser!.uid;
      const vehicle = buildVehicle(uid);

      expect(service.canRemove(vehicle, uid)).toBeTrue();
    });

    it('should return false when the vehicle has no owner and the user id does not match', () => {
      const vehicle = buildVehicle();

      expect(service.canRemove(vehicle, 'another-user')).toBeFalse();
    });

    it('should return false when vehicle is null and there is no authenticated user', () => {
      authMock.currentUser = null;

      expect(service.canRemove(null, 'another-user')).toBeFalse();
    });

  });

});
