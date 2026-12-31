import { TestBed } from '@angular/core/testing';
import { HttpHandlerFn, HttpInterceptorFn, HttpRequest, HttpResponse } from '@angular/common/http';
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

  });

});
