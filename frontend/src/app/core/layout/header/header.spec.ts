import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';
import { provideRouter } from '@angular/router';

import { HeaderComponent } from '../header/header';

import { AuthService } from '../../../features/auth/data-access/auth-service';
import { InvitationService } from '../../../features/invitations/data-access/invitation-service';
import { VehicleInvitation } from '../../../features/invitations/models/invitation';

const invitationServiceMock = {
  pendingInvitations: signal<VehicleInvitation[]>([]),
  pendingCount: signal(0),
  acceptInvitation: jasmine.createSpy('acceptInvitation'),
  declineInvitation: jasmine.createSpy('declineInvitation'),
};

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;
  let authServiceMock: { isLogged: WritableSignal<boolean> };

  const getHeader = (): HTMLElement => fixture.nativeElement.querySelector('header')!;
  const getNavigation = (): HTMLElement => fixture.nativeElement.querySelector('app-navigation')!;
  const getAuthActions = (): HTMLElement => fixture.nativeElement.querySelector('app-auth-actions')!;
  const getNotifications = (): HTMLElement | null => fixture.nativeElement.querySelector('app-notifications');
  const getHeaderActions = (): HTMLElement => fixture.nativeElement.querySelector('.header__actions')!;

  beforeEach(async () => {
    authServiceMock = {
      isLogged: signal(false),
    };

    await TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authServiceMock},
        { provide: InvitationService, useValue: invitationServiceMock },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('Component creation', () => {

    it('should create', () => {
      expect(component).toBeTruthy();
    });

  });

  describe('Auth state', () => {

    it('should expose the isLogged signal of AuthService', () => {
      expect(component.isLogged()).toBeFalse();
    });

    it('should update isLogged when the user logs in', () => {
      authServiceMock.isLogged.set(true);

      expect(component.isLogged()).toBeTrue();
    });

  });

  describe('Template rendering', () => {

    it('should render the header element with correct role and class', () => {
      const header = getHeader();

      expect(header).toBeTruthy();
      expect(header.getAttribute('role')).toBe('banner');
      expect(header.classList.contains('header')).toBeTrue();
    });

    it('should render NavigationComponent', () => {
      const navigation = getNavigation();

      expect(navigation).toBeTruthy();
    });

    it('should render AuthActionsComponent', () => {
      const authActions = getAuthActions();
      
      expect(authActions).toBeTruthy();
    });

    it('should not render NotificationBellComponent when user is not logged in', () => {
      expect(getNotifications()).toBeNull();
    });

    it('should render NotificationBellComponent when user is logged in', () => {
      authServiceMock.isLogged.set(true);
      fixture.detectChanges();

      expect(getNotifications()).toBeTruthy();
    });

    it('should remove NotificationBellComponent when the user logs out', () => {
      authServiceMock.isLogged.set(true);
      fixture.detectChanges();

      authServiceMock.isLogged.set(false);
      fixture.detectChanges();

      expect(getNotifications()).toBeNull();
    });

    it('should render AuthActionsComponent when user is logged in', () => {
      authServiceMock.isLogged.set(true);
      fixture.detectChanges();

      expect(getAuthActions()).toBeTruthy();
    });

  });

  describe('Layout structure', () => {

    it('should contain NavigationComponent before the header actions', () => {
      const header = getHeader();
      const navigation = getNavigation();
      const actions = getHeaderActions();

      expect(navigation).toBeTruthy();
      expect(actions).toBeTruthy();

      const navigationIndex = Array.from(header.children).indexOf(navigation);
      const actionsIndex = Array.from(header.children).indexOf(actions!);

      expect(navigationIndex).toBeLessThan(actionsIndex);
    });

    it('should contain NotificationBellComponent before AuthActionsComponent', () => {
      authServiceMock.isLogged.set(true);
      fixture.detectChanges();

      const actions = getHeaderActions();

      const notificationBell = getNotifications();
      const authActions = getAuthActions();

      expect(notificationBell).toBeTruthy();
      expect(authActions).toBeTruthy();

      const notificationBellIndex = Array.from(actions.children).indexOf(notificationBell!);
      const authActionsIndex = Array.from(actions.children).indexOf(authActions);

      expect(notificationBellIndex).toBeLessThan(authActionsIndex);
    });

    it('should render NavigationComponent as a direct child of the header', () => {
      expect(getNavigation().parentElement).toBe(getHeader());
    });

    it('should render AuthActionsComponent inside the header actions', () => {
      expect(getAuthActions().parentElement).toBe(getHeaderActions());
    });

  });

});
