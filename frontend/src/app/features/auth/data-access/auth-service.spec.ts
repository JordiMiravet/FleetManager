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

  describe('Readonly state', () => {

    it('should not expose a setter for the user', () => {
      expect('set' in service.user).toBeFalse();
    });

    it('should not expose a setter for isLogged', () => {
      expect('set' in service.isLogged).toBeFalse();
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

  describe('Auth actions', () => {

    const credentials = {
      email: 'IHateTestsXD@hotmail.com',
      password: '123456'
    };

    it('register should return a promise', async () => {
      const result = TestBed.runInInjectionContext(() => service.register(credentials));

      expect(typeof result.then).toBe('function');
      await result.catch(() => undefined);
    });

    it('login should return a promise', async () => {
      const result = TestBed.runInInjectionContext(() => service.login(credentials));

      expect(typeof result.then).toBe('function');
      await result.catch(() => undefined);
    });

    it('logout should call signOut', async () => {
      await TestBed.runInInjectionContext(() => service.logout());

      expect(authMock.signOut).toHaveBeenCalledTimes(1);
    });

    it('logout should resolve when signOut resolves', async () => {
      const result = TestBed.runInInjectionContext(() => service.logout());

      await expectAsync(result).toBeResolved();
    });

    it('logout should reject when signOut fails', async () => {
      authMock.signOut.and.rejectWith(new Error('Sign out failure'));

      const result = TestBed.runInInjectionContext(() => service.logout());

      await expectAsync(result).toBeRejectedWithError('Sign out failure');
    });

  });

});
