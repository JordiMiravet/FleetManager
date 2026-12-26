import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { provideRouter, Router } from '@angular/router';

import { AuthActionsComponent } from './auth-actions';

import { AuthService } from '../../../features/auth/data-access/auth-service';
import { LayoutMessagesService } from '../i18n/layout-messages-service';

class MockAuthService {
  isLogged = signal(false);
  logout = jasmine.createSpy('logout').and.returnValue(Promise.resolve());
}

@Component({
  selector: 'app-login-test',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>Login Page</p>'
})
class LoginComponent {}

@Component({
  selector: 'app-register-test',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>Register Page</p>'
})
class RegisterComponent {}

describe('AuthActionsComponent', () => {
  let component: AuthActionsComponent;
  let fixture: ComponentFixture<AuthActionsComponent>;
  let authService: MockAuthService;

  const getSettingsButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('.navbar__auth-button');
  const getLoginButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('[data-test="loginButton"]');
  const getRegisterButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('[data-test="registerButton"]');
  const getDrawer = (): HTMLElement => fixture.nativeElement.querySelector('app-account-drawer');
  const getDrawerDebugElement = () => fixture.debugElement.query(sel => sel.name === 'app-account-drawer');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthActionsComponent],
      providers: [
        provideRouter([
          { path: 'auth/login', component: LoginComponent },
          { path: 'auth/register', component: RegisterComponent }
        ]),
        { provide: AuthService, useClass: MockAuthService },
        LayoutMessagesService,
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AuthActionsComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as unknown as MockAuthService;
    fixture.detectChanges();
  });

  describe('Component creation', () => {

    it('should create', () => {
      expect(component).toBeTruthy();
    });

  });

  describe('Initial state', () => {

    it('should initialize isDrawerOpen as false', () => {
      expect(component.isDrawerOpen()).toBeFalse();
    });

    it('should reflect isLogged signal from AuthService', () => {
      expect(component.isLogged()).toBe(authService.isLogged());

      authService.isLogged.set(true);

      expect(component.isLogged()).toBeTrue();
    });

  });

  describe('Template rendering', () => {

    it('should render settings button when user is logged', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      const settingsButton = getSettingsButton();
      expect(settingsButton).toBeTruthy();
    });

    it('should render Register and Login buttons when user is NOT logged', () => {
      authService.isLogged.set(false);
      fixture.detectChanges();

      const loginButton = getLoginButton();
      const registerButton = getRegisterButton();

      expect(loginButton).toBeTruthy();
      expect(registerButton).toBeTruthy();
    });

    it('should not render drawer by default when user is logged', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      const drawer = getDrawer();
      expect(drawer).toBeFalsy();
    });

    it('should render drawer when isDrawerOpen is true', () => {
      authService.isLogged.set(true);
      component.isDrawerOpen.set(true);
      fixture.detectChanges();

      const drawer = getDrawer();
      expect(drawer).toBeTruthy();
    });

    it('should navigate to login when the login button is clicked', () => {
      const router = TestBed.inject(Router);
      const navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.callThrough();

      const loginButton = getLoginButton();
      loginButton.click();

      expect(navigateByUrlSpy.calls.mostRecent().args[0].toString()).toBe('/auth/login');
    });

    it('should navigate to register when the register button is clicked', () => {
      const router = TestBed.inject(Router);
      const navigateByUrlSpy = spyOn(router, 'navigateByUrl').and.callThrough();

      const registerButton = getRegisterButton();
      registerButton.click();

      expect(navigateByUrlSpy.calls.mostRecent().args[0].toString()).toBe('/auth/register');
    });

    it('should NOT render settings button when user is NOT logged', () => {
      const settingsButton = fixture.nativeElement.querySelector(`[aria-label="${component.drawerMsg.aria.openButton}"]`);

      expect(settingsButton).toBeFalsy();
    });

    it('should NOT render Register and Login buttons when user is logged', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      expect(getLoginButton()).toBeFalsy();
      expect(getRegisterButton()).toBeFalsy();
    });

    it('should render the text of the Login button', () => {
      const loginButton = getLoginButton();

      expect(loginButton.textContent?.trim()).toBe(component.authActionsMsg.buttons.login);
    });

    it('should render the text of the Register button', () => {
      const registerButton = getRegisterButton();

      expect(registerButton.textContent?.trim()).toBe(component.authActionsMsg.buttons.register);
    });

    it('should NOT render drawer when user is NOT logged even if isDrawerOpen is true', () => {
      component.isDrawerOpen.set(true);
      fixture.detectChanges();

      expect(getDrawer()).toBeFalsy();
    });

  });

  describe('Drawer behavior', () => {

    it('should open drawer when settings button is clicked', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      const settingsButton = getSettingsButton();
      settingsButton.click();
      fixture.detectChanges();

      expect(component.isDrawerOpen()).toBeTrue();
    });

    it('should close drawer when drawer emits close event', () => {
      authService.isLogged.set(true);
      component.isDrawerOpen.set(true);
      fixture.detectChanges();

      getDrawerDebugElement().triggerEventHandler('drawerClose');
      fixture.detectChanges();

      const drawer = getDrawer();
      expect(drawer).toBeFalsy();
    });

    it('should render the drawer after the settings button is clicked', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      const settingsButton = getSettingsButton();
      settingsButton.click();
      fixture.detectChanges();

      expect(getDrawer()).toBeTruthy();
    });

  });

  describe('Method: openDrawer', () => {

    it('should set isDrawerOpen to true', () => {
      component.isDrawerOpen.set(false);
      component.openDrawer();

      expect(component.isDrawerOpen()).toBeTrue();
    });

  });

  describe('Method: closeDrawer', () => {

    it('should set isDrawerOpen to false', () => {
      component.isDrawerOpen.set(true);
      component.closeDrawer();

      expect(component.isDrawerOpen()).toBeFalse();
    });

  });

  describe('Interactions', () => {

    it('should call logout and navigate to login when onLogout is called', async () => {
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');

      component.onLogout();

      expect(authService.logout).toHaveBeenCalledTimes(1);

      await authService.logout.calls.mostRecent().returnValue;

      expect(navigateSpy).toHaveBeenCalledWith(['/auth/login']);
    });

    it('should call onLogout when drawer emits logout event', () => {
      authService.isLogged.set(true);
      component.isDrawerOpen.set(true);
      fixture.detectChanges();

      spyOn(component, 'onLogout');

      const drawerDebugElement = getDrawerDebugElement();
      drawerDebugElement.triggerEventHandler('logout');

      expect(component.onLogout).toHaveBeenCalled();
    });

  });

  describe('Drawer integration', () => {

    it('should close drawer when close event is emitted from account drawer', () => {
      authService.isLogged.set(true);
      component.isDrawerOpen.set(true);
      fixture.detectChanges();

      const drawerDebugElement = getDrawerDebugElement();
      drawerDebugElement.triggerEventHandler('drawerClose');

      expect(component.isDrawerOpen()).toBeFalse();
    });

  });

  describe('Error handling', () => {

    it('should log error when logout fails', fakeAsync(() => {
      const consoleSpy = spyOn(console, 'error');

      authService.logout.and.returnValue(
        Promise.reject(new Error('Logout error'))
      );

      component.onLogout();
      tick();

      expect(consoleSpy).toHaveBeenCalledWith(jasmine.any(Error));
    }));

    it('should not navigate to login when logout fails', fakeAsync(() => {
      spyOn(console, 'error');
      const router = TestBed.inject(Router);
      const navigateSpy = spyOn(router, 'navigate');

      authService.logout.and.returnValue(
        Promise.reject(new Error('Logout error'))
      );

      component.onLogout();
      tick();

      expect(navigateSpy).not.toHaveBeenCalled();
    }));

    it('should not log an error when logout succeeds', async () => {
      const consoleSpy = spyOn(console, 'error');
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate');

      component.onLogout();
      await authService.logout.calls.mostRecent().returnValue;

      expect(consoleSpy).not.toHaveBeenCalled();
    });

  });

  describe('Reactive updates', () => {

    it('should update template when isLogged signal changes', () => {
      authService.isLogged.set(false);
      fixture.detectChanges();

      const loginButton = getLoginButton();
      const registerButton = getRegisterButton(); 

      expect(loginButton).toBeTruthy();
      expect(registerButton).toBeTruthy();

      authService.isLogged.set(true);
      fixture.detectChanges();

      const settingsButton = getSettingsButton();

      expect(settingsButton).toBeTruthy();
    });

  });

  describe('Accessibility', () => {

    it('should have aria-label on settings button', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      const settingsButton = getSettingsButton();

      expect(settingsButton.getAttribute('aria-label')).toBe(component.drawerMsg.aria.openButton);
    });

    it('should have aria-label on login button', () => {
      authService.isLogged.set(false);
      fixture.detectChanges();

      const loginButton = getLoginButton();

      expect(loginButton.getAttribute('aria-label')).toBe(component.authActionsMsg.aria.login);
    });

    it('should have aria-label on register button', () => {
      authService.isLogged.set(false);
      fixture.detectChanges();

      const registerButton = getRegisterButton();

      expect(registerButton.getAttribute('aria-label')).toBe(component.authActionsMsg.aria.register);
    });

    it('should hide the settings icon from assistive technologies', () => {
      authService.isLogged.set(true);
      fixture.detectChanges();

      const icon = getSettingsButton().querySelector('i');

      expect(icon?.getAttribute('aria-hidden')).toBe('true');
    });

  });

});
