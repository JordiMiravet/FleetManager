import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { NotificationsComponent } from './notifications';

import { InvitationService } from '../../../features/invitations/data-access/invitation-service';
import { VehicleInvitation } from '../../../features/invitations/models/invitation';

const invitationServiceMock = {
  pendingInvitations: signal<VehicleInvitation[]>([]),
  pendingCount: signal(0),
  acceptInvitation: jasmine.createSpy('acceptInvitation'),
  declineInvitation: jasmine.createSpy('declineInvitation'),
};

describe('NotificationsComponent', () => {
  let component: NotificationsComponent;
  let fixture: ComponentFixture<NotificationsComponent>;

  const getNotificationBell = (): HTMLElement | null => fixture.nativeElement.querySelector('app-notification-bell');
  const getBells = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('app-notification-bell');
  const getBellButton = (): HTMLButtonElement | null => fixture.nativeElement.querySelector('app-notification-bell button.notification-bell');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ NotificationsComponent ],
      providers: [
        { provide: InvitationService, useValue: invitationServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('NotificationBellComponent', () => {

    it('should render NotificationBellComponent', () => {
      const notificationBell = getNotificationBell();

      expect(notificationBell).toBeTruthy();
    });

    it('should render only one NotificationBellComponent', () => {
      expect(getBells()).toHaveSize(1);
    });

    it('should render the bell button inside the NotificationBellComponent', () => {
      expect(getBellButton()).toBeTruthy();
    });

  });

});
