import { TestBed } from '@angular/core/testing';
import { Auth, User } from '@angular/fire/auth';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { guestGuard } from './guest.guard';

type GuardResult = boolean | UrlTree;

interface AuthStateObserver {
  next: (user: User | null) => void;
  error: (error: Error) => void;
  complete: () => void;
}

describe('guestGuard', () => {
  let router: Router;
  let observer: AuthStateObserver;
  let unsubscribeSpy: jasmine.Spy;
  let authMock: { onAuthStateChanged: jasmine.Spy };

  const userMock = { uid: 'JordiTheBest' } as unknown as User;

  const runGuard = () => TestBed.runInInjectionContext(() => guestGuard());

  const resolveGuard = (user: User | null): Promise<GuardResult> => {
    const result = firstValueFrom(runGuard());
    observer.next(user);

    return result;
  };

  beforeEach(() => {
    unsubscribeSpy = jasmine.createSpy('unsubscribe');
    authMock = {
      onAuthStateChanged: jasmine
        .createSpy('onAuthStateChanged')
        .and.callFake(
          (
            next: AuthStateObserver['next'],
            error: AuthStateObserver['error'],
            complete: AuthStateObserver['complete'],
          ) => {
            observer = { next, error, complete };

            return unsubscribeSpy;
          },
        ),
    };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: Auth, useValue: authMock }],
    });

    router = TestBed.inject(Router);
  });

  describe('Unauthenticated user', () => {

    it('should allow access when there is no authenticated user', async () => {
      const result = await resolveGuard(null);

      expect(result).toBeTrue();
    });

    it('should not redirect when there is no authenticated user', async () => {
      const result = await resolveGuard(null);

      expect(result instanceof UrlTree).toBeFalse();
    });

  });

  describe('Authenticated user', () => {

    it('should redirect with a url tree when there is an authenticated user', async () => {
      const result = await resolveGuard(userMock);

      expect(result instanceof UrlTree).toBeTrue();
    });

    it('should redirect to the root of the application', async () => {
      const result = await resolveGuard(userMock);

      expect(router.serializeUrl(result as UrlTree)).toBe('/');
    });

    it('should not allow access when there is an authenticated user', async () => {
      const result = await resolveGuard(userMock);

      expect(result).not.toBeTrue();
    });
  
  });

  describe('Auth state subscription', () => {

    it('should read the auth state once', () => {
      runGuard().subscribe();

      expect(authMock.onAuthStateChanged).toHaveBeenCalledTimes(1);
    });

    it('should wait for the auth state before deciding', () => {
      const results: GuardResult[] = [];

      runGuard().subscribe(result => results.push(result));

      expect(results).toEqual([]);
    });

    it('should only use the first auth state', () => {
      const results: GuardResult[] = [];

      runGuard().subscribe(result => results.push(result));
      observer.next(null);
      observer.next(userMock);

      expect(results).toEqual([true]);
    });

    it('should complete after the first auth state', () => {
      let completed = false;

      runGuard().subscribe({ complete: () => completed = true });
      observer.next(null);

      expect(completed).toBeTrue();
    });

    it('should stop listening to the auth state after the first one', () => {
      runGuard().subscribe();
      observer.next(null);

      expect(unsubscribeSpy).toHaveBeenCalledTimes(1);
    });

  });

  describe('Error handling', () => {

    it('should propagate the error of the auth state', () => {
      const failure = new Error('Auth failure');
      let received: unknown;

      runGuard().subscribe({ error: error => received = error });
      observer.error(failure);

      expect(received).toBe(failure);
    });

  });

});
