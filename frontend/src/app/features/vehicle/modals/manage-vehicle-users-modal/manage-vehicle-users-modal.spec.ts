import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';

import { ManageVehicleUsersModalComponent } from './manage-vehicle-users-modal';

import { AuthorizationService } from '../../../../core/services/authorization/authorization-service';
import { VehicleMessagesService } from '../../i18n/vehicle-messages-service';
import { VehicleInterface } from '../../models/vehicle';
import { InvitationStatus } from '../../../invitations/enums/invitation-status.enum';
import { VehicleInvitation } from '../../../invitations/models/invitation';

const vehicleMock: VehicleInterface = {
  _id: '1',
  name: 'Pagani',
  model: 'Huayra',
  plate: 'ABC123',
  users: [
    { userId: '1', email: 'test@gmail.com' }
  ]
};

const vehicleWithoutUsersMock: VehicleInterface = {
  ...vehicleMock,
  users: []
};

const vehicleForPermissionMock: VehicleInterface = {
  _id: '1',
  name: 'R34',
  model: 'Skyline',
  plate: '123-ABC',
  users: [
    { userId: 'JordiTheBest', email: 'jordithebest@gmail.com' }
  ]
};

const invitationMock: VehicleInvitation = {
  _id: 'invitation-1',
  vehicleId: '1',
  vehicleName: 'Pagani',
  ownerId: 'JordiTheBest',
  ownerEmail: 'jordi@test.com',
  invitedEmail: 'test@test.com',
  status: InvitationStatus.Pending,
  invitedAt: '2026-08-10'
};

const otherInvitationMock: VehicleInvitation = {
  ...invitationMock,
  _id: 'invitation-2',
  invitedEmail: 'other@test.com'
};

describe('ManageVehicleUsersModalComponent', () => {
  let component: ManageVehicleUsersModalComponent;
  let fixture: ComponentFixture<ManageVehicleUsersModalComponent>;

  const permissionMock = {
    isOwner: jasmine.createSpy('isOwner'),
    canRemove: jasmine.createSpy('canRemove')
  };

  const getOverlay = (): HTMLElement => fixture.nativeElement.querySelector('dialog');
  const getModal = (): HTMLElement => fixture.nativeElement.querySelector('.modal');

  const getEmptyMessage = (): HTMLElement => fixture.nativeElement.querySelector('.modal__empty');
  const getUsers = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.modal__user');

  const getEmailInput = (): HTMLInputElement => fixture.nativeElement.querySelector('#userEmail');
  const getErrorText = (): HTMLElement => fixture.nativeElement.querySelector('.modal__error-text');
  const getSuccessText = (): HTMLElement => fixture.nativeElement.querySelector('.modal__note--success');
  const getSpinner = (): HTMLElement => fixture.nativeElement.querySelector('.pi-spinner');

  const getInvitations = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.modal__invitation');
  const getInvitationsEmptyMessage = (): HTMLElement => fixture.nativeElement.querySelector('.modal__empty--invitations');
  const getInvitationDeleteButtons = (): DebugElement[] => fixture.debugElement.queryAll(By.css('.modal__invitation app-delete-button'));

  const getSubmitButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('.modal__button--submit');
  const getCancelButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('.modal__button--cancel');

  beforeEach(async () => {
    permissionMock.isOwner.calls.reset();
    permissionMock.isOwner.and.returnValue(false);
    permissionMock.canRemove.calls.reset();
    permissionMock.canRemove.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [ ManageVehicleUsersModalComponent ],
      providers: [
        { provide: AuthorizationService, useValue: permissionMock },
        VehicleMessagesService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ManageVehicleUsersModalComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('vehicle', null);

    fixture.detectChanges();
  });

  function setAsOwner(): void {
    permissionMock.isOwner.and.returnValue(true);
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('permission logic', () => {

    it('should return true when user is vehicle owner', () => {
      permissionMock.isOwner.and.returnValue(true);

      const result = component.isOwner();
      expect(result).toBeTrue();
    });

    it('should return false when user is not vehicle owner', () => {
      permissionMock.isOwner.and.returnValue(false);

      const result = component.isOwner();
      expect(result).toBeFalse();
    });

    it('should call permission service when checking removable user', () => {
      fixture.componentRef.setInput('vehicle', vehicleForPermissionMock);
      fixture.detectChanges();

      component.canRemove('JordiTheBest');
      expect(permissionMock.canRemove).toHaveBeenCalledWith(vehicleForPermissionMock, 'JordiTheBest');
    });

    it('should return the answer of the permission service when checking removable user', () => {
      permissionMock.canRemove.and.returnValue(true);

      expect(component.canRemove('JordiTheBest')).toBeTrue();
    });

  });

  describe('submit logic', () => {

    it('should show required error when email is empty', () => {
      component.email.set('');
      component.onSubmit();

      expect(component.error()).toBe(component.usersMsg.errors.emailRequired);
      expect(component.loading()).toBeFalse();
    });

    it('should show required error when email only has spaces', () => {
      component.email.set('   ');
      component.onSubmit();

      expect(component.error()).toBe(component.usersMsg.errors.emailRequired);
      expect(component.loading()).toBeFalse();
    });

    it('should show invalid email error when email format is incorrect', () => {
      component.email.set('invalid-email');
      component.onSubmit();

      expect(component.error()).toBe(component.usersMsg.errors.invalidEmail);
      expect(component.loading()).toBeFalse();
    });

    it('should not emit invite event when email is invalid', () => {
      const emitSpy = spyOn(component.inviteUser, 'emit');

      component.email.set('invalid-email');
      component.onSubmit();

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit invite event when email is valid', () => {
      const emitSpy = spyOn(component.inviteUser, 'emit');

      component.email.set('jordithebest@gmail.com');
      component.onSubmit();

      expect(component.error()).toBe('');
      expect(component.loading()).toBeTrue();
      expect(emitSpy).toHaveBeenCalledWith('jordithebest@gmail.com');
    });

    it('should trim the email before emitting the invite event', () => {
      const emitSpy = spyOn(component.inviteUser, 'emit');

      component.email.set('  jordithebest@gmail.com ');
      component.onSubmit();

      expect(emitSpy).toHaveBeenCalledOnceWith('jordithebest@gmail.com');
    });

    it('should clear the previous error when email is valid', () => {
      component.error.set('Previous error');
      component.email.set('jordithebest@gmail.com');
      component.onSubmit();

      expect(component.error()).toBe('');
    });

    it('should clear the previous success message when submitting again', () => {
      component.success.set('Invitation sent to someone@gmail.com');
      component.email.set('invalid-email');
      component.onSubmit();

      expect(component.success()).toBe('');
    });

  });

  describe('loading state', () => {

    beforeEach(() => setAsOwner());

    it('should disable submit button when loading', () => {
      component.loading.set(true);
      fixture.detectChanges();

      const submitButton = getSubmitButton();

      expect(submitButton.disabled).toBeTrue();
    });

    it('should show spinner when loading', () => {
      component.loading.set(true);
      fixture.detectChanges();

      const spinner = getSpinner();

      expect(spinner).toBeTruthy();
    });

    it('should show the sending text when loading', () => {
      component.loading.set(true);
      fixture.detectChanges();

      const submitButton = getSubmitButton();

      expect(submitButton.textContent).toContain(component.usersMsg.buttons.inviting);
    });

    it('should disable cancel button when loading', () => {
      component.loading.set(true);
      fixture.detectChanges();

      const cancelButton = getCancelButton();

      expect(cancelButton.disabled).toBeTrue();
    });

  });

  describe('error template', () => {

    beforeEach(() => setAsOwner());

    it('should show error message when error is set', () => {
      component.error.set('User already exists');
      fixture.detectChanges();

      const errorText = getErrorText();

      expect(errorText).toBeTruthy();
      expect(errorText.textContent).toContain('User already exists');
    });

    it('should not show error message when error is empty', () => {
      component.error.set('');
      fixture.detectChanges();

      const errorText = getErrorText();

      expect(errorText).toBeFalsy();
    });

    it('should set aria-invalid to true when error is set', () => {
      component.error.set('User already exists');
      fixture.detectChanges();

      const emailInput = getEmailInput();
      
      expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    });

  });

  describe('success template', () => {

    beforeEach(() => setAsOwner());

    it('should show success message when success is set', () => {
      component.success.set('Invitation sent to user@example.com');
      fixture.detectChanges();

      const successText = getSuccessText();

      expect(successText).toBeTruthy();
      expect(successText.textContent).toContain('Invitation sent to user@example.com');
    });

    it('should announce the success message to assistive technologies', () => {
      component.success.set('Invitation sent to user@example.com');
      fixture.detectChanges();

      const successText = getSuccessText();

      expect(successText.getAttribute('role')).toBe('status');
    });

    it('should not show success message when success is empty', () => {
      component.success.set('');
      fixture.detectChanges();

      const successText = getSuccessText();

      expect(successText).toBeFalsy();
    });

  });

  describe('remove user behavior', () => {

    it('should emit removeUser event when removing user', () => {
      const emitSpy = spyOn(component.removeUser, 'emit');

      component.onRemoveUser('jordiElGuapo');

      expect(emitSpy).toHaveBeenCalledWith('jordiElGuapo');
    });

  });

  describe('error handling', () => {

    it('should set error message and stop loading when setError is called', () => {
      component.loading.set(true);

      component.setError('Error');

      expect(component.error()).toBe('Error');
      expect(component.loading()).toBeFalse();
    });

    it('should clear the previous success message when setError is called', () => {
      component.success.set('Invitation sent to someone@gmail.com');

      component.setError('Error');

      expect(component.success()).toBe('');
    });

  });

  describe('invitation sent', () => {

    beforeEach(() => {
      component.loading.set(true);
      component.error.set('Previous error');
      component.email.set('user@example.com');

      component.setSuccess('user@example.com');
    });

    it('should show the confirmation with the email', () => {
      expect(component.success()).toBe(component.usersMsg.success.invitationSent('user@example.com'));
    });

    it('should stop loading', () => {
      expect(component.loading()).toBeFalse();
    });

    it('should clear the previous error', () => {
      expect(component.error()).toBe('');
    });

    it('should clear the email so another user can be invited', () => {
      expect(component.email()).toBe('');
    });

  });

  describe('modal reset behavior', () => {

    it('should reset modal state', () => {
      component.loading.set(true);
      component.error.set('Error');
      component.success.set('Invitation sent to someone@gmail.com');
      component.email.set('JordiTheBest@gmail.com');

      component.resetModal();

      expect(component.loading()).toBeFalse();
      expect(component.error()).toBe('');
      expect(component.success()).toBe('');
      expect(component.email()).toBe('');
    });

  });

  describe('cancel behavior', () => {

    it('should emit cancel and reset modal', () => {
      const emitSpy = spyOn(component.modalCancel, 'emit');
      const resetSpy = spyOn(component, 'resetModal');

      component.onCancel();

      expect(emitSpy).toHaveBeenCalled();
      expect(resetSpy).toHaveBeenCalled();
    });

  });

  describe('template rendering', () => {

    it('should show empty users message when vehicle has no users', () => {
      fixture.componentRef.setInput('vehicle', vehicleWithoutUsersMock);
      fixture.detectChanges();

      const emptyMessage = getEmptyMessage();

      expect(emptyMessage).toBeTruthy();
      expect(emptyMessage?.textContent).toContain(component.usersMsg.status.noUsers);
    });

    it('should render users list when vehicle has users', () => {
      fixture.componentRef.setInput('vehicle', vehicleMock);
      fixture.detectChanges();

      const users = getUsers();

      expect(users).toHaveSize(1);
      expect(users[0].textContent).toContain('test@gmail.com');
    });

    it('should not render the invitation form when user is not the owner', () => {
      const emailInput = getEmailInput();

      expect(emailInput).toBeFalsy();
    });

    it('should render the invitation form when user is the owner', () => {
      setAsOwner();

      const emailInput = getEmailInput();

      expect(emailInput).toBeTruthy();
    });

    it('should show the invite button text', () => {
      setAsOwner();

      const submitButton = getSubmitButton();

      expect(submitButton.textContent).toContain(component.usersMsg.buttons.invite);
    });

  });

  describe('pending invitations template', () => {

    it('should not render the pending invitations when user is not the owner', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock]);
      fixture.detectChanges();

      expect(getInvitations()).toHaveSize(0);
      expect(getInvitationsEmptyMessage()).toBeFalsy();
    });

    it('should show the pending invitations title when user is the owner', () => {
      setAsOwner();

      expect(getModal().textContent).toContain(component.usersMsg.status.pendingInvitations);
    });

    it('should show the empty message when the owner has no pending invitations', () => {
      setAsOwner();

      expect(getInvitationsEmptyMessage()?.textContent).toContain(component.usersMsg.status.noPendingInvitations);
    });

    it('should not show the empty message when there are pending invitations', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock]);
      setAsOwner();

      expect(getInvitationsEmptyMessage()).toBeFalsy();
    });

    it('should render one item per pending invitation', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock, otherInvitationMock]);
      setAsOwner();

      expect(getInvitations()).toHaveSize(2);
    });

    it('should show the invited email and the date of the invitation', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock]);
      setAsOwner();

      const [invitation] = Array.from(getInvitations());

      expect(invitation.textContent).toContain('test@test.com');
      expect(invitation.textContent).toContain('Aug 10, 2026');
    });

    it('should set the datetime attribute with the date of the invitation', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock]);
      setAsOwner();

      const time = fixture.nativeElement.querySelector('.modal__invitation time') as HTMLElement;

      expect(time.getAttribute('datetime')).toBe('2026-08-10');
    });

    it('should render a cancel button for every pending invitation', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock, otherInvitationMock]);
      setAsOwner();

      expect(getInvitationDeleteButtons()).toHaveSize(2);
    });

    it('should label every cancel button with the invited email', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock]);
      setAsOwner();

      const [button] = getInvitationDeleteButtons();

      expect(button.nativeElement.getAttribute('aria-label'))
        .toBe(component.usersMsg.aria.cancelInvitation('test@test.com'));
    });

  });

  describe('cancel invitation behavior', () => {

    it('should emit cancelInvitation with the invitation id', () => {
      const emitSpy = spyOn(component.cancelInvitation, 'emit');

      component.onCancelInvitation('invitation-1');

      expect(emitSpy).toHaveBeenCalledOnceWith('invitation-1');
    });

    it('should not emit removeUser when cancelling an invitation', () => {
      const emitSpy = spyOn(component.removeUser, 'emit');

      component.onCancelInvitation('invitation-1');

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should call onCancelInvitation when a cancel button emits event', () => {
      fixture.componentRef.setInput('pendingInvitations', [invitationMock, otherInvitationMock]);
      setAsOwner();

      const spy = spyOn(component, 'onCancelInvitation');
      getInvitationDeleteButtons()[1].triggerEventHandler('delete');

      expect(spy).toHaveBeenCalledOnceWith('invitation-2');
    });

  });

  describe('template interactions', () => {

    it('should call onSubmit when pressing Enter on email input', () => {
      setAsOwner();

      const submitSpy = spyOn(component, 'onSubmit');

      const emailInput = getEmailInput();
      emailInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
      fixture.detectChanges();

      expect(submitSpy).toHaveBeenCalled();
    });

    it('should emit invite event when clicking the submit button with a valid email', () => {
      setAsOwner();

      const emitSpy = spyOn(component.inviteUser, 'emit');

      component.email.set('jordithebest@gmail.com');
      getSubmitButton().click();

      expect(emitSpy).toHaveBeenCalledOnceWith('jordithebest@gmail.com');
    });

    it('should call onCancel when clicking overlay', () => {
      const cancelSpy = spyOn(component, 'onCancel');

      const overlay = getOverlay();
      overlay.click();
      fixture.detectChanges();

      expect(cancelSpy).toHaveBeenCalled();
    });

    it('should not call onCancel when clicking inside modal container', () => {
      const cancelSpy = spyOn(component, 'onCancel');

      const modal = getModal();
      modal.click();
      fixture.detectChanges();

      expect(cancelSpy).not.toHaveBeenCalled();
    });

  });

  describe('delete button interaction', () => {

    it('should call onRemoveUser when delete button emits event', () => {
      permissionMock.isOwner.and.returnValue(true);
      permissionMock.canRemove.and.returnValue(true);
      
      fixture.componentRef.setInput('vehicle', vehicleMock);
      setAsOwner();

      const spy = spyOn(component, 'onRemoveUser');
      const deleteBtn = fixture.debugElement.query(By.css('app-delete-button'));
      deleteBtn.triggerEventHandler('delete');

      expect(spy).toHaveBeenCalledWith('1');
    });

    it('should not render the delete button when the user cannot be removed', () => {
      fixture.componentRef.setInput('vehicle', vehicleMock);
      setAsOwner();

      const deleteBtn = fixture.debugElement.query(By.css('app-delete-button'));

      expect(deleteBtn).toBeNull();
    });

  });

});
