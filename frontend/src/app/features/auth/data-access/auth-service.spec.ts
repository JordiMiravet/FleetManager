import { TestBed } from '@angular/core/testing';
import { Auth, User } from '@angular/fire/auth';

import { AuthService } from './auth-service';

describe('AuthService', () => {
  let service: AuthService;
  let authStateCallback: (user: User | null) => void;
  let authMock: { onAuthStateChanged: jasmine.Spy; signOut: jasmine.Spy };

  const userMock = { uid: '123', email: 'test@test.com' } as User;

  beforeEach(() => {
    authMock = {
      onAuthStateChanged: jasmine
        .createSpy('onAuthStateChanged')
        .and.callFake((next: (user: User | null) => void) => {
          authStateCallback = next;

          return () => undefined;
        }),
      signOut: jasmine.createSpy('signOut').and.resolveTo(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: Auth, useValue: authMock }
      ]
    });

    service = TestBed.inject(AuthService);
  });

  describe('Service creation', () => {

    it('should be created', () => {
      expect(service).toBeTruthy();
    });

  });

  describe('Initial state', () => {

    it('should initialize isLogged signal as false', () => {
      expect(service.isLogged()).toBe(false);
    });

    it('should initialize user signal as null', () => {
      expect(service.user()).toBeNull();
    });

    it('should subscribe once to the auth state', () => {
      expect(authMock.onAuthStateChanged).toHaveBeenCalledTimes(1);
    });

  });

  describe('Auth state reactions', () => {

    it('should expose the user received from the auth state', () => {
      authStateCallback(userMock);

      expect(service.user()).toBe(userMock);
    });

    it('should set isLogged to true when user is authenticated', () => {
      authStateCallback(userMock);

      expect(service.isLogged()).toBeTrue();
    });

    it('should set isLogged to false when user is null', () => {
      authStateCallback(null);

      expect(service.isLogged()).toBeFalse();
    });

    it('isLogged should react to auth state changes', () => {
      expect(service.isLogged()).toBeFalse();

      authStateCallback(userMock);
      expect(service.isLogged()).toBeTrue();

      authStateCallback(null);
      expect(service.isLogged()).toBeFalse();
    });

    it('should clear the user when the auth state becomes null', () => {
      authStateCallback(userMock);
      authStateCallback(null);

      expect(service.user()).toBeNull();
    });

  });

});
