import { User } from '@angular/fire/auth';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { firstValueFrom, Observable, of } from 'rxjs';

import { authGuard } from './auth.guard';

describe('authGuard', () => {

  const userMock = { uid: 'JordiTheBest' } as unknown as User;

  const resolveGuard = (user: User | null, url = '/vehicles'): Promise<unknown> => {
    const route = {} as ActivatedRouteSnapshot;
    const state = { url } as RouterStateSnapshot;
    const pipe = authGuard.data.authGuardPipe;

    return firstValueFrom(pipe(route, state)(of(user)) as Observable<unknown>);
  };

  describe('Authenticated user', () => {

    it('should allow access when there is an authenticated user', async () => {
      const result = await resolveGuard(userMock);

      expect(result).toBeTrue();
    });

    it('should not redirect when there is an authenticated user', async () => {
      const result = await resolveGuard(userMock);

      expect(Array.isArray(result)).toBeFalse();
    });

  });

  describe('Unauthenticated user', () => {

    it('should redirect to the auth page when there is no authenticated user', async () => {
      const result = await resolveGuard(null);

      expect(result).toEqual(['/auth']);
    });

    it('should redirect to the auth page whatever route was requested', async () => {
      for (const url of ['/', '/map', '/calendar', '/graphics']) {
        const result = await resolveGuard(null, url);

        expect(result).withContext(url).toEqual(['/auth']);
      }
    });

    it('should not allow access when there is no authenticated user', async () => {
      const result = await resolveGuard(null);

      expect(result).not.toBeTrue();
    });

  });

  describe('Route configuration', () => {

    it('should protect the route with a single guard', () => {
      expect(authGuard.canActivate).toHaveSize(1);
    });

  });

});
