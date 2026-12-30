import { ComponentFixture, TestBed } from '@angular/core/testing';
import { computed, signal } from '@angular/core';
import { By } from '@angular/platform-browser';

import { NotificationBellComponent } from './notification-bell';

import { InvitationService } from '../../data-access/invitation-service';
import { InvitationStatus } from '../../enums/invitation-status.enum';
import { VehicleInvitation } from '../../models/invitation';

const buildInvitation = (id: string): VehicleInvitation => ({
  _id: id,
  vehicleId: `vehicle-${id}`,
  vehicleName: `Vehicle ${id}`,
  ownerId: 'owner-1',
  ownerEmail: 'owner1@fleetmanager.dev',
  invitedEmail: 'you@fleetmanager.dev',
  status: InvitationStatus.Pending,
  invitedAt: '2026-08-10',
});

const pendingInvitationsSignal = signal<VehicleInvitation[]>([]);

const invitationServiceMock = {
  pendingInvitations: pendingInvitationsSignal.asReadonly(),
  pendingCount: computed(() => pendingInvitationsSignal().length),
  acceptInvitation: jasmine.createSpy('acceptInvitation'),
  declineInvitation: jasmine.createSpy('declineInvitation'),
};

describe('NotificationBellComponent', () => {
  let component: NotificationBellComponent;
  let fixture: ComponentFixture<NotificationBellComponent>;

  const getButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button.notification-bell');
  const getBadge = (): HTMLElement | null => fixture.nativeElement.querySelector('.notification-bell__badge');
  const getIcon = (): HTMLElement | null => fixture.nativeElement.querySelector('i.pi-bell');
  const getDropdown = (): HTMLElement | null => fixture.nativeElement.querySelector('app-notification-dropdown');
  const getCards = (): NodeListOf<Element> => fixture.nativeElement.querySelectorAll('app-invitation-card');
  const getEmptyMessage = (): HTMLElement | null => fixture.nativeElement.querySelector('.notification-dropdown__empty');
  const getAcceptButtons = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.invitation-card__button--accept');
  const getDeclineButtons = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.invitation-card__button--decline');
  const getVehicleNames = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.invitation-card__vehicle-name');
  const getListItems = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.notification-bell__list li');

  const setPending = (...ids: string[]): void => {
    pendingInvitationsSignal.set(ids.map(id => buildInvitation(id)));
    fixture.detectChanges();
  };

  const openPanel = (): void => {
    getButton().click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    pendingInvitationsSignal.set([]);
    invitationServiceMock.acceptInvitation.calls.reset();
    invitationServiceMock.declineInvitation.calls.reset();

    await TestBed.configureTestingModule({
      imports: [ NotificationBellComponent ],
      providers: [
        { provide: InvitationService, useValue: invitationServiceMock },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationBellComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render a bell icon', () => {
    expect(getIcon()).not.toBeNull();
  });

  it('should hide the bell icon from assistive technologies', () => {
    expect(getIcon()?.getAttribute('aria-hidden')).toBe('true');
  });

  describe('badge', () => {

    it('should not render when there are no pending invitations', () => {
      expect(getBadge()).toBeNull();
    });

    it('should render the pending count when there are pending invitations', () => {
      setPending('1', '2');

      expect(getBadge()?.textContent?.trim()).toBe('2');
    });

    it('should hide the badge from assistive technologies', () => {
      setPending('1');

      expect(getBadge()?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should update when the pending invitations change', () => {
      setPending('1');
      expect(getBadge()?.textContent?.trim()).toBe('1');

      setPending();

      expect(getBadge()).toBeNull();
    });

  });

  describe('aria-label', () => {

    it('should mention the pending count when there are pending invitations', () => {
      setPending('1');

      expect(getButton().getAttribute('aria-label')).toBe(component.notificationBellMsg.aria.button(1));
    });

    it('should not mention the pending count when there are no pending invitations', () => {
      expect(getButton().getAttribute('aria-label')).toBe(component.notificationBellMsg.aria.button(0));
    });

    it('should update the pending count when the invitations change', () => {
      setPending('1');
      setPending('1', '2');

      expect(getButton().getAttribute('aria-label')).toBe(component.notificationBellMsg.aria.button(2));
    });

  });

  describe('panel toggle', () => {

    it('should not render the dropdown by default', () => {
      expect(getDropdown()).toBeNull();
    });

    it('should render the dropdown after clicking the bell', () => {
      openPanel();

      expect(getDropdown()).not.toBeNull();
    });

    it('should close the dropdown when clicking the bell again', () => {
      openPanel();
      openPanel();

      expect(getDropdown()).toBeNull();
    });

    it('should close the dropdown when it emits panelClose', () => {
      openPanel();

      const dropdown = fixture.debugElement.query(By.css('app-notification-dropdown'));
      dropdown.triggerEventHandler('panelClose');
      fixture.detectChanges();

      expect(getDropdown()).toBeNull();
    });

    it('should set aria-expanded based on the panel state', () => {
      expect(getButton().getAttribute('aria-expanded')).toBe('false');

      openPanel();

      expect(getButton().getAttribute('aria-expanded')).toBe('true');
    });

    it('should close the dropdown when Escape is pressed', () => {
      openPanel();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      fixture.detectChanges();

      expect(getDropdown()).toBeNull();
    });

    it('should close the dropdown when the backdrop is clicked', () => {
      openPanel();

      const backdrop: HTMLElement = fixture.nativeElement.querySelector('.notification-dropdown__backdrop');
      backdrop.click();
      fixture.detectChanges();

      expect(getDropdown()).toBeNull();
    });

    it('should keep the dropdown open when clicking inside the panel', () => {
      openPanel();

      const panel: HTMLElement = fixture.nativeElement.querySelector('.notification-dropdown');
      panel.click();
      fixture.detectChanges();

      expect(getDropdown()).not.toBeNull();
    });

    it('should set aria-expanded to false after closing the panel', () => {
      openPanel();
      openPanel();

      expect(getButton().getAttribute('aria-expanded')).toBe('false');
    });

    it('should render the dropdown again when the panel is reopened', () => {
      openPanel();
      openPanel();
      openPanel();

      expect(getDropdown()).not.toBeNull();
    });

    it('should render the bell as a button', () => {
      expect(getButton().getAttribute('type')).toBe('button');
    });

  });

  describe('component methods', () => {

    it('should open the panel when togglePanel is called', () => {
      component.togglePanel();

      expect(component.isPanelOpen()).toBeTrue();
    });

    it('should close the panel when closePanel is called', () => {
      component.isPanelOpen.set(true);

      component.closePanel();

      expect(component.isPanelOpen()).toBeFalse();
    });

    it('should delegate acceptInvitation to the invitation service', () => {
      component.acceptInvitation('7');

      expect(invitationServiceMock.acceptInvitation).toHaveBeenCalledOnceWith('7');
    });

    it('should delegate declineInvitation to the invitation service', () => {
      component.declineInvitation('7');

      expect(invitationServiceMock.declineInvitation).toHaveBeenCalledOnceWith('7');
    });

  });

  describe('invitation list rendering', () => {

    it('should render one card per pending invitation', () => {
      setPending('1', '2');
      openPanel();

      expect(getCards()).toHaveSize(2);
    });

    it('should show the empty state when there are no pending invitations', () => {
      openPanel();

      expect(getEmptyMessage()?.textContent?.trim()).toBe(component.notificationBellMsg.emptyState);
    });

    it('should not show the empty state when there are pending invitations', () => {
      setPending('1');
      openPanel();

      expect(getEmptyMessage()).toBeNull();
    });

    it('should update the cards while the panel is open', () => {
      setPending('1', '2');
      openPanel();

      setPending('2');

      expect(getCards()).toHaveSize(1);
    });

    it('should render the vehicle name of every invitation', () => {
      setPending('1', '2');
      openPanel();

      const names = Array.from(getVehicleNames()).map(name => name.textContent?.trim());

      expect(names).toEqual(['Vehicle 1', 'Vehicle 2']);
    });

    it('should render every card inside a list item', () => {
      setPending('1', '2');
      openPanel();

      expect(getListItems()).toHaveSize(2);
    });

    it('should show the empty state when the last invitation disappears while the panel is open', () => {
      setPending('1');
      openPanel();

      setPending();

      expect(getEmptyMessage()?.textContent?.trim()).toBe(component.notificationBellMsg.emptyState);
    });

  });

  describe('answering an invitation', () => {

    beforeEach(() => {
      setPending('1', '2');
      openPanel();
    });

    it('should call acceptInvitation with the id when a card emits accept', () => {
      getAcceptButtons()[0].click();

      expect(invitationServiceMock.acceptInvitation).toHaveBeenCalledOnceWith('1');
    });

    it('should call declineInvitation with the id when a card emits decline', () => {
      getDeclineButtons()[0].click();

      expect(invitationServiceMock.declineInvitation).toHaveBeenCalledOnceWith('1');
    });

    it('should not decline the invitation when accepting it', () => {
      getAcceptButtons()[0].click();

      expect(invitationServiceMock.declineInvitation).not.toHaveBeenCalled();
    });

    it('should not accept the invitation when declining it', () => {
      getDeclineButtons()[0].click();

      expect(invitationServiceMock.acceptInvitation).not.toHaveBeenCalled();
    });

    it('should answer the invitation of the card that was clicked', () => {
      getAcceptButtons()[1].click();

      expect(invitationServiceMock.acceptInvitation).toHaveBeenCalledOnceWith('2');
    });

  });

});
