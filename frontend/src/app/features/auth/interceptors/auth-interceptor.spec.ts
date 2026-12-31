import { TestBed } from '@angular/core/testing';
import { HttpHandlerFn, HttpHeaders, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { Auth } from '@angular/fire/auth';

import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  let authMock: { currentUser: { getIdToken: jasmine.Spy } | null };
  let next: jasmine.Spy<HttpHandlerFn>;

  const request = new HttpRequest('GET', '/test');
  const response = new HttpResponse({ status: 200 });

  const interceptor: HttpInterceptorFn = (req, handler) =>
    TestBed.runInInjectionContext(() => authInterceptor(req, handler));

  const authenticate = (token = 'test-token'): void => {
    authMock.currentUser = {
      getIdToken: jasmine.createSpy('getIdToken').and.resolveTo(token)
    };
  };

  const sentRequest = (): HttpRequest<unknown> => next.calls.mostRecent().args[0];

  beforeEach(() => {
    authMock = { currentUser: null };
    next = jasmine.createSpy<HttpHandlerFn>('next').and.returnValue(of(response));

    TestBed.configureTestingModule({
      providers: [
        { provide: Auth, useValue: authMock }
      ]
    });
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  describe('When user is not authenticated', () => {

    it('should forward the original request', async () => {
      await firstValueFrom(interceptor(request, next));

      expect(next).toHaveBeenCalledOnceWith(request);
    });

    it('should not add the authorization header', async () => {
      await firstValueFrom(interceptor(request, next));

      expect(sentRequest().headers.has('Authorization')).toBeFalse();
    });

    it('should emit the response of the next handler', async () => {
      const result = await firstValueFrom(interceptor(request, next));

      expect(result).toBe(response);
    });

  });

  describe('When user is authenticated', () => {

    it('should add authorization header with user token', async () => {
      authenticate();

      await firstValueFrom(interceptor(request, next));

      expect(authMock.currentUser?.getIdToken).toHaveBeenCalled();
      expect(sentRequest().headers.get('Authorization')).toBe('Bearer test-token');
    });

    it('should request the token once per request', async () => {
      authenticate();

      await firstValueFrom(interceptor(request, next));

      expect(authMock.currentUser?.getIdToken).toHaveBeenCalledTimes(1);
    });

    it('should not modify the original request', async () => {
      authenticate();

      await firstValueFrom(interceptor(request, next));

      expect(request.headers.has('Authorization')).toBeFalse();
      expect(sentRequest()).not.toBe(request);
    });

    it('should keep the method, url, body and headers of the request', async () => {
      authenticate();
      const original = new HttpRequest('POST', '/vehicles', { name: 'Ferrari' }, {
        headers: new HttpHeaders({ 'X-Custom': 'value' })
      });

      await firstValueFrom(interceptor(original, next));

      expect(sentRequest().method).toBe('POST');
      expect(sentRequest().url).toBe('/vehicles');
      expect(sentRequest().body).toEqual({ name: 'Ferrari' });
      expect(sentRequest().headers.get('X-Custom')).toBe('value');
    });

    it('should call the next handler once', async () => {
      authenticate();

      await firstValueFrom(interceptor(request, next));

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should use a fresh token for every request', async () => {
      authenticate('first-token');
      await firstValueFrom(interceptor(request, next));

      authMock.currentUser?.getIdToken.and.resolveTo('second-token');
      await firstValueFrom(interceptor(request, next));

      expect(next.calls.argsFor(0)[0].headers.get('Authorization')).toBe('Bearer first-token');
      expect(next.calls.argsFor(1)[0].headers.get('Authorization')).toBe('Bearer second-token');
    });

    it('should emit the response of the next handler', async () => {
      authenticate();

      const result = await firstValueFrom(interceptor(request, next));

      expect(result).toBe(response);
    });

    it('should propagate the error and not call the next handler when the token fails', async () => {
      authMock.currentUser = {
        getIdToken: jasmine.createSpy('getIdToken').and.rejectWith(new Error('Token failure'))
      };

      await expectAsync(firstValueFrom(interceptor(request, next))).toBeRejectedWithError('Token failure');
      expect(next).not.toHaveBeenCalled();
    });

  });

});
