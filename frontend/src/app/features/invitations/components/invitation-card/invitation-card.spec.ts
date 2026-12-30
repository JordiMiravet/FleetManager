import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvitationCardComponent } from './invitation-card';
import { VehicleInvitation } from '../../models/invitation';
import { InvitationStatus } from '../../enums/invitation-status.enum';

describe('InvitationCardComponent', () => {
  let component: InvitationCardComponent;
  let fixture: ComponentFixture<InvitationCardComponent>;

  const mockInvitation: VehicleInvitation = {
    _id: 'inv-1',
    vehicleId: '1',
    vehicleName: 'Ferrari LaFerrari',
    ownerId: 'owner-1',
    ownerEmail: 'owner1@fleetmanager.dev',
    invitedEmail: 'you@fleetmanager.dev',
    status: InvitationStatus.Pending,
    invitedAt: '2026-08-10',
  };

  const otherInvitation: VehicleInvitation = {
    ...mockInvitation,
    _id: 'inv-2',
    vehicleName: 'Audi RS6',
    ownerEmail: 'owner2@fleetmanager.dev',
    invitedAt: '2026-08-14',
  };

  const getCard = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card');

  const getButtonAccept = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card__button--accept');
  const getAcceptIcon = (): HTMLElement | null => getButtonAccept()?.querySelector('.pi-check') ?? null;

  const getButtonDecline = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card__button--decline');
  const getDeclineIcon = (): HTMLElement | null => getButtonDecline()?.querySelector('.pi-times') ?? null;

  const getVehicleName = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card__vehicle-name');
  const getOwnerEmail = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card__owner span');
  const getOwnerLabel = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card__owner');
  const getInvitationDate = (): HTMLElement | null => fixture.nativeElement.querySelector('.invitation-card__date');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ InvitationCardComponent ],
    }).compileComponents();

    fixture = TestBed.createComponent(InvitationCardComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('invitation', mockInvitation);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('rendering', () => {

    it('should render the card as a list item', () => {
      expect(getCard()?.getAttribute('role')).toBe('listitem');
    });

    it('should display the vehicle name', () => {
      expect(getVehicleName()?.textContent.trim()).toBe('Ferrari LaFerrari');
    });

    it('should display the owner email', () => {
      expect(getOwnerEmail()?.textContent.trim()).toBe('owner1@fleetmanager.dev');
    });

    it('should display the owner label', () => {
      expect(getOwnerLabel()?.textContent).toContain(component.invitationCardMsg.labels.owner);
    });

    it('should display the invitation date', () => {
      expect(getInvitationDate()?.getAttribute('datetime')).toBe('2026-08-10');
      expect(getInvitationDate()?.textContent.trim().length).toBeGreaterThan(0);
    });

    it('should format the invitation date as mediumDate', () => {
      expect(getInvitationDate()?.textContent.trim()).toBe('Aug 10, 2026');
    });

    it('should render an Accept button', () => {
      expect(getButtonAccept()).not.toBeNull();
      expect(getButtonAccept()?.textContent).toContain(component.invitationCardMsg.buttons.accept);
    });

    it('should render Accept as a button', () => {
      expect(getButtonAccept()?.getAttribute('type')).toBe('button');
    });

    it('should render a Decline button', () => {
      expect(getButtonDecline()).not.toBeNull();
      expect(getButtonDecline()?.textContent).toContain(component.invitationCardMsg.buttons.decline);
    });

    it('should render Decline as a button', () => {
      expect(getButtonDecline()?.getAttribute('type')).toBe('button');
    });

    it('should render the card as an article', () => {
      expect(getCard()?.tagName).toBe('ARTICLE');
    });

    it('should render the vehicle name as a heading', () => {
      expect(getVehicleName()?.tagName).toBe('H3');
    });

    it('should render the invitation date inside a time element', () => {
      expect(getInvitationDate()?.tagName).toBe('TIME');
    });

    it('should render the icons of the Accept and Decline buttons', () => {
      expect(getAcceptIcon()).not.toBeNull();
      expect(getDeclineIcon()).not.toBeNull();
    });

    it('should update the displayed data when the invitation changes', () => {
      fixture.componentRef.setInput('invitation', otherInvitation);
      fixture.detectChanges();

      expect(getVehicleName()?.textContent.trim()).toBe('Audi RS6');
      expect(getOwnerEmail()?.textContent.trim()).toBe('owner2@fleetmanager.dev');
      expect(getInvitationDate()?.getAttribute('datetime')).toBe('2026-08-14');
      expect(getInvitationDate()?.textContent.trim()).toBe('Aug 14, 2026');
    });
  
  });

  describe('actions', () => {

    it('should emit accept with the invitation id when Accept is clicked', () => {
      const acceptSpy = spyOn(component.accept, 'emit');

      getButtonAccept()?.click();

      expect(acceptSpy).toHaveBeenCalledOnceWith('inv-1');
    });

    it('should emit decline with the invitation id when Decline is clicked', () => {
      const declineSpy = spyOn(component.decline, 'emit');

      getButtonDecline()?.click();

      expect(declineSpy).toHaveBeenCalledOnceWith('inv-1');
    });

    it('should not emit decline when Accept is clicked', () => {
      const declineSpy = spyOn(component.decline, 'emit');

      getButtonAccept()?.click();

      expect(declineSpy).not.toHaveBeenCalled();
    });

    it('should not emit accept when Decline is clicked', () => {
      const acceptSpy = spyOn(component.accept, 'emit');

      getButtonDecline()?.click();

      expect(acceptSpy).not.toHaveBeenCalled();
    });

    it('should emit accept once per click', () => {
      const acceptSpy = spyOn(component.accept, 'emit');

      getButtonAccept()?.click();
      getButtonAccept()?.click();

      expect(acceptSpy).toHaveBeenCalledTimes(2);
    });

    it('should emit decline once per click', () => {
      const declineSpy = spyOn(component.decline, 'emit');

      getButtonDecline()?.click();
      getButtonDecline()?.click();

      expect(declineSpy).toHaveBeenCalledTimes(2);
    });

    it('should emit accept when onAccept is called', () => {
      const acceptSpy = spyOn(component.accept, 'emit');

      component.onAccept();

      expect(acceptSpy).toHaveBeenCalledOnceWith('inv-1');
    });

    it('should emit decline when onDecline is called', () => {
      const declineSpy = spyOn(component.decline, 'emit');

      component.onDecline();

      expect(declineSpy).toHaveBeenCalledOnceWith('inv-1');
    });

    it('should emit the id of the new invitation when the input changes', () => {
      const acceptSpy = spyOn(component.accept, 'emit');
      fixture.componentRef.setInput('invitation', otherInvitation);
      fixture.detectChanges();

      getButtonAccept()?.click();

      expect(acceptSpy).toHaveBeenCalledOnceWith('inv-2');
    });

  });

  describe('accessibility', () => {

    it('should use the accept aria message with the vehicle name on Accept', () => {
      expect(getButtonAccept()?.getAttribute('aria-label')).toBe(component.invitationCardMsg.aria.accept('Ferrari LaFerrari'));
    });

    it('should hide the Accept icon from assistive technologies', () => {
      expect(getAcceptIcon()?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should use the decline aria message with the vehicle name on Decline', () => {
      expect(getButtonDecline()?.getAttribute('aria-label')).toBe(component.invitationCardMsg.aria.decline('Ferrari LaFerrari'));
    });

    it('should hide the Decline icon from assistive technologies', () => {
      expect(getDeclineIcon()?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should update the aria messages when the invitation changes', () => {
      fixture.componentRef.setInput('invitation', otherInvitation);
      fixture.detectChanges();

      expect(getButtonAccept()?.getAttribute('aria-label')).toBe(component.invitationCardMsg.aria.accept('Audi RS6'));
      expect(getButtonDecline()?.getAttribute('aria-label')).toBe(component.invitationCardMsg.aria.decline('Audi RS6'));
    });

  });

});
