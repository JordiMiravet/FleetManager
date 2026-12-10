import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { By } from '@angular/platform-browser';

import { VehicleViewComponent } from './vehicle-view';

import { VehicleService } from '../../data-access/vehicle-service';
import { VehicleInterface } from '../../models/vehicle';
import { VehicleModalService } from '../../state/vehicle-modal-service';
import { GeolocationService } from '../../../../core/services/geolocation/geolocation-service';
import { VehicleModalState } from '../../enums/vehicle-modal-state.enum';
import { ManageVehicleUsersModalComponent } from '../../modals/manage-vehicle-users-modal/manage-vehicle-users-modal';
import { VehicleMessagesService } from '../../i18n/vehicle-messages-service';
import { InvitationStatus } from '../../../invitations/enums/invitation-status.enum';
import { VehicleInvitation } from '../../../invitations/models/invitation';

const authMock = {
  isLoggedIn: jasmine.createSpy('isLoggedIn').and.returnValue(true),
  getUser: jasmine.createSpy('getUser').and.returnValue({ name: 'JordiTheBest', role: 'admin' }),
  currentUser: { 
    uid: 'JordiTheBest' 
  } as { uid: string } | null
};

const vehicleServiceMock = {
  vehicles: signal<VehicleInterface[]>([]),
  loadVehicles: jasmine.createSpy('loadVehicles'),
  addVehicle: jasmine.createSpy('addVehicle'),
  updateVehicle: jasmine.createSpy('updateVehicle'),
  deleteVehicle: jasmine.createSpy('deleteVehicle'),
  inviteUser: jasmine.createSpy('inviteUser'),
  getVehicleInvitations: jasmine.createSpy('getVehicleInvitations'),
  cancelInvitation: jasmine.createSpy('cancelInvitation'),
  removeUserFromVehicle: jasmine.createSpy('removeUserFromVehicle'),
};

const VehicleModalServiceMock = {
  isOpen: signal(false),
  mode: signal<'create' | 'edit'>('create'),
  selectedVehicle: signal<VehicleInterface | null>(null),
  activeModal: signal<VehicleModalState>(VehicleModalState.Closed),
  formMode: signal<'create' | 'edit'>('create'),
  openCreate: jasmine.createSpy('openCreate'),
  close: jasmine.createSpy('close'),
  openConfirmDelete: jasmine.createSpy('openConfirmDelete')
};

const geolocationServiceMock = {
  getCurrentLocation: jasmine.createSpy('getCurrentLocation')
};

const vehicleMock: VehicleInterface = {
  _id: '123',
  name: 'Ferrari',
  model: 'F8',
  plate: '12345XC',
  location: { lat: 10, lng: 20 }
};

const vehicleWithoutLocationMock: VehicleInterface = {
  name: 'Ferrari',
  model: 'F8',
  plate: '12345XC'
};

const ownedVehicleMock: VehicleInterface = {
  ...vehicleMock,
  userId: 'JordiTheBest'
};

const invitationMock: VehicleInvitation = {
  _id: 'invitation-1',
  vehicleId: '123',
  vehicleName: 'Ferrari',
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

describe('VehicleViewComponent', () => {
  let component: VehicleViewComponent;
  let fixture: ComponentFixture<VehicleViewComponent>;

  const getCreateButton = (): HTMLElement => fixture.nativeElement.querySelector('app-create-button');

  const getTable = (): HTMLElement => fixture.nativeElement.querySelector('app-vehicle-table');
  const getTableActions = (): HTMLElement => fixture.nativeElement.querySelector('app-vehicle-table-actions');
  const getTablePagination = (): HTMLElement => fixture.nativeElement.querySelector('app-vehicle-table-pagination');

  const getEmptyState = (): HTMLElement => fixture.nativeElement.querySelector('app-vehicle-empty-state');

  const getVehicleFormModal = (): HTMLElement => fixture.nativeElement.querySelector('app-vehicle-form-modal');
  const getUserManagementModal = (): HTMLElement => fixture.nativeElement.querySelector('app-manage-vehicle-users-modal');
  const getConfirmModal = (): HTMLElement => fixture.nativeElement.querySelector('app-confirm-modal');

  beforeEach(async () => {
    vehicleServiceMock.loadVehicles.calls.reset();
    vehicleServiceMock.addVehicle.calls.reset();
    vehicleServiceMock.updateVehicle.calls.reset();
    vehicleServiceMock.deleteVehicle.calls.reset();
    vehicleServiceMock.inviteUser.calls.reset();
    vehicleServiceMock.getVehicleInvitations.calls.reset();
    vehicleServiceMock.cancelInvitation.calls.reset();
    vehicleServiceMock.removeUserFromVehicle.calls.reset();
    vehicleServiceMock.vehicles.set([]);
    VehicleModalServiceMock.openCreate.calls.reset();
    VehicleModalServiceMock.close.calls.reset();
    VehicleModalServiceMock.openConfirmDelete.calls.reset();
    geolocationServiceMock.getCurrentLocation.calls.reset();

    VehicleModalServiceMock.selectedVehicle.set(null);
    VehicleModalServiceMock.formMode.set('create');
    VehicleModalServiceMock.activeModal.set(VehicleModalState.Closed);
    authMock.currentUser = { 
      uid: 'JordiTheBest' 
    };

    await TestBed.configureTestingModule({
      imports: [ VehicleViewComponent ],
      providers: [
        { provide: Auth, useValue: authMock } ,
        { provide: VehicleService, useValue: vehicleServiceMock },
        { provide: VehicleModalService, useValue: VehicleModalServiceMock },
        { provide: GeolocationService, useValue: geolocationServiceMock },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Initial state', () => {

    it('should expose the vehicle list from VehicleService', () => {
      vehicleServiceMock.vehicles.set([vehicleMock]);

      expect(component.vehicleList()).toEqual([vehicleMock]);
    });

    it('should call loadVehicles on init', () => {
      expect(vehicleServiceMock.loadVehicles).toHaveBeenCalled();
    });

    it('should expose VehicleModalState enum', () => {
      expect(component.VehicleModalState).toBe(VehicleModalState);
    });

    it('should have delete confirmation messages', () => {
      expect(component.confirmMsg.deleteVehicle.title).toBe('Delete vehicle?');
      expect(component.confirmMsg.deleteVehicle.message).toBe('Are you sure you want to delete this vehicle? This action cannot be undone.');
    });

  });

  describe('Save vehicle', () => {

    it('should keep provided location when vehicle already has location', async () => {
      VehicleModalServiceMock.formMode.set('create');

      await component.saveVehicle(vehicleMock);

      expect(geolocationServiceMock.getCurrentLocation).not.toHaveBeenCalled();
    });

    it('should get geolocation when creating vehicle without location', async () => {
      VehicleModalServiceMock.formMode.set('create');
      geolocationServiceMock.getCurrentLocation.and.returnValue(Promise.resolve([41.5, 2.3]));

      await component.saveVehicle(vehicleWithoutLocationMock);

      expect(geolocationServiceMock.getCurrentLocation).toHaveBeenCalled();
      expect(vehicleServiceMock.addVehicle).toHaveBeenCalledWith({
        ...vehicleWithoutLocationMock,
        location: { lat: 41.5, lng: 2.3 }
      });
    });

    it('should use fallback location when geolocation fails on create', async () => {
      VehicleModalServiceMock.formMode.set('create');
      geolocationServiceMock.getCurrentLocation.and.returnValue(Promise.reject(new Error('geolocation failed')));

      await component.saveVehicle(vehicleWithoutLocationMock);

      expect(vehicleServiceMock.addVehicle).toHaveBeenCalledWith({
        ...vehicleWithoutLocationMock,
        location: { lat: 41.402, lng: 2.194 }
      });
    });

    it('should call addVehicle when mode is create', async () => {
      VehicleModalServiceMock.formMode.set('create');

      await component.saveVehicle(vehicleMock);

      expect(vehicleServiceMock.addVehicle).toHaveBeenCalledWith(vehicleMock);
    });

    it('should call updateVehicle when mode is edit', async () => {
      const updatedData: VehicleInterface = {
        name: 'Lamborghini',
        model: 'Aventador',
        plate: '54321AB'
      };

      VehicleModalServiceMock.formMode.set('edit');
      VehicleModalServiceMock.selectedVehicle.set(vehicleMock);

      await component.saveVehicle(updatedData);

      expect(vehicleServiceMock.updateVehicle).toHaveBeenCalledWith(vehicleMock, {
        ...updatedData,
        location: vehicleMock.location
      });
    });

    it('should preserve original location when editing', async () => {

      const updatedData: VehicleInterface = {
        name: 'Ferrari',
        model: 'F8 Tributo',
        plate: '12345XC'
      };

      VehicleModalServiceMock.formMode.set('edit');
      VehicleModalServiceMock.selectedVehicle.set(vehicleMock);

      await component.saveVehicle(updatedData);

      const callArgs = vehicleServiceMock.updateVehicle.calls.mostRecent().args;
      expect(callArgs[1].location).toEqual(vehicleMock.location);
    });

    it('should not update vehicle if no original vehicle is selected', async () => {
      VehicleModalServiceMock.formMode.set('edit');
      VehicleModalServiceMock.selectedVehicle.set(null);

      await component.saveVehicle(vehicleWithoutLocationMock);

      expect(vehicleServiceMock.updateVehicle).not.toHaveBeenCalled();
    });

    it('should close the vehicle modal after saving', async () => {
      VehicleModalServiceMock.formMode.set('create');

      await component.saveVehicle(vehicleWithoutLocationMock);

      expect(VehicleModalServiceMock.close).toHaveBeenCalled();
    });

  });

  describe('Delete vehicle', () => {

    it('should delete vehicle when confirmed', () => {
      VehicleModalServiceMock.selectedVehicle.set(vehicleMock);
      component.confirmDeleteVehicle();

      expect(vehicleServiceMock.deleteVehicle).toHaveBeenCalledWith(vehicleMock);
    });

    it('should not delete if no vehicle is selected', () => {
      VehicleModalServiceMock.selectedVehicle.set(null);
      component.confirmDeleteVehicle();

      expect(vehicleServiceMock.deleteVehicle).not.toHaveBeenCalled();
    });

    it('should close modal after deleting', () => {
      VehicleModalServiceMock.selectedVehicle.set(vehicleMock);
      component.confirmDeleteVehicle();

      expect(VehicleModalServiceMock.close).toHaveBeenCalled();
    });

  });

  describe('Template rendering', () => {

    it('should render vehicle table when vehicle list is not empty', () => {
      vehicleServiceMock.vehicles.set([
        { name: 'Lamborghini', model: 'Aventador', plate: 'LMB2026' },
        { name: 'Ferrari', model: 'F8 Tributo', plate: 'F8X2019' }
      ]);

      fixture.detectChanges();

      const tableElement = getTable();
      expect(tableElement).toBeTruthy();
    });

    it('should render empty state when vehicle list is empty', () => {
      vehicleServiceMock.vehicles.set([]);
      fixture.detectChanges();

      const emptyStateElement = getEmptyState();
      expect(emptyStateElement).toBeTruthy();
    });

    it('should open create modal when create button emits event', () => {
      const createButton = getCreateButton();
      createButton.dispatchEvent(new Event('create'));

      expect(VehicleModalServiceMock.openCreate).toHaveBeenCalled();
    });

    it('should render vehicle form modal when vehicle modal is open', () => {
      VehicleModalServiceMock.isOpen.set(true);
      VehicleModalServiceMock.activeModal.set(VehicleModalState.VehicleForm);

      fixture.detectChanges();

      const formModalElement = getVehicleFormModal();
      expect(formModalElement).toBeTruthy();
    });

    it('should render vehicle table actions when vehicle list is not empty', () => {
      vehicleServiceMock.vehicles.set([
        { name: 'Lamborghini', model: 'Aventador', plate: 'LMB2026' }
      ]);

      fixture.detectChanges();

      const tableActionsElement = getTableActions();
      expect(tableActionsElement).toBeTruthy();
    });

    it('should render vehicle table pagination when vehicle list is not empty', () => {
      vehicleServiceMock.vehicles.set([
        { name: 'Lamborghini', model: 'Aventador', plate: 'LMB2026' }
      ]);

      fixture.detectChanges();

      const paginationElement = getTablePagination();
      expect(paginationElement).toBeTruthy();
    });

    it('should render confirm delete modal when delete modal is open', () => {
      VehicleModalServiceMock.activeModal.set(VehicleModalState.ConfirmDelete);

      fixture.detectChanges();

      const confirmModalElement = getConfirmModal();
      expect(confirmModalElement).toBeTruthy();
    });

    it('should render user management modal when user management modal is open', () => {
      VehicleModalServiceMock.activeModal.set(VehicleModalState.UserManagement);
      fixture.detectChanges();

      const userModalElement = getUserManagementModal();
      expect(userModalElement).toBeTruthy();
    });

  });

  describe('Filter vehicles', () => {

    beforeEach(() => {
      vehicleServiceMock.vehicles.set([
        { _id: '1', name: 'Ferrari', model: 'F8', plate: '12345XC' },
        { _id: '2', name: 'Lamborghini', model: 'Aventador', plate: 'LMB2026' },
        { _id: '3', name: 'Pagani', model: 'Huayra', plate: 'PAG0001' }
      ]);
    });

    it('should call onFilterChange and update filterState', () => {
      const newState = { query: 'ferrari', sortField: 'name' as const, sortDir: 'asc' as const };

      component.onFilterChange(newState);

      expect(component.filterState()).toEqual(newState);
    });

    it('should filter vehicles by name', () => {
      component.onFilterChange({ query: 'ferrari', sortField: 'name', sortDir: 'asc' });

      const result = component.filteredVehicles();
      expect(result).toHaveSize(1);
      expect(result[0].name).toBe('Ferrari');
    });

    it('should filter vehicles by model', () => {
      component.onFilterChange({ query: 'aventador', sortField: 'name', sortDir: 'asc' });

      const result = component.filteredVehicles();
      expect(result).toHaveSize(1);
      expect(result[0].model).toBe('Aventador');
    });

    it('should filter vehicles by plate', () => {
      component.onFilterChange({ query: 'pag0001', sortField: 'name', sortDir: 'asc' });

      const result = component.filteredVehicles();
      expect(result).toHaveSize(1);
      expect(result[0].plate).toBe('PAG0001');
    });

    it('should return all vehicles when query is empty', () => {
      component.onFilterChange({ query: '', sortField: 'name', sortDir: 'asc' });

      const result = component.filteredVehicles();
      expect(result).toHaveSize(3);
    });

    it('should sort vehicles ascending by default field', () => {
      component.onFilterChange({ query: '', sortField: 'name', sortDir: 'asc' });

      const result = component.filteredVehicles();
      expect(result[0].name).toBe('Ferrari');
      expect(result[1].name).toBe('Lamborghini');
      expect(result[2].name).toBe('Pagani');
    });

    it('should sort vehicles descending when sortDir is desc', () => {
      component.onFilterChange({ query: '', sortField: 'name', sortDir: 'desc' });

      const result = component.filteredVehicles();
      expect(result[0].name).toBe('Pagani');
      expect(result[2].name).toBe('Ferrari');
    });

    it('should update filterState with new filter values', () => {
      const newState = { 
        query: 'ferrari', 
        sortField: 'name' as const, 
        sortDir: 'asc' as const 
      };

      component.onFilterChange(newState);

      expect(component.filterState()).toEqual(newState);
    });

  });

  describe('Invite user to vehicle', () => {

    it('should set selectedVehicle and open user management modal', () => {
      component.openAddUserModal(vehicleMock);

      expect(component.selectedVehicle()).toEqual(vehicleMock);
      expect(VehicleModalServiceMock.activeModal()).toBe(VehicleModalState.UserManagement);
    });

    it('should call inviteUser on VehicleService', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      expect(vehicleServiceMock.inviteUser).toHaveBeenCalledWith('123', 'test@test.com');
    });

    it('should show success message when invitation succeeds', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });

      const setSuccessSpy = jasmine.createSpy('setSuccess');

      component['userModal'] = {
        setSuccess: setSuccessSpy,
        setError: jasmine.createSpy('setError')
      } as any;

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      expect(setSuccessSpy).toHaveBeenCalledWith('test@test.com');
    });

    it('should add the sent invitation at the top of the pending invitations', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });

      component.selectedVehicle.set(vehicleMock);
      component.pendingInvitations.set([otherInvitationMock]);
      component.inviteUser('test@test.com');

      expect(component.pendingInvitations()).toEqual([invitationMock, otherInvitationMock]);
    });

    it('should keep the user management modal open when invitation succeeds', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });
      VehicleModalServiceMock.activeModal.set(VehicleModalState.UserManagement);

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      expect(VehicleModalServiceMock.activeModal()).toBe(VehicleModalState.UserManagement);
      expect(VehicleModalServiceMock.close).not.toHaveBeenCalled();
    });

    it('should set error message when invitation fails', () => {
      const errorResponse = {
        error: { message: 'User already added' }
      };

      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ error }: any) => error(errorResponse)
      });

      const setErrorSpy = jasmine.createSpy('setError');

      component['userModal'] = {
        setSuccess: jasmine.createSpy('setSuccess'),
        setError: setErrorSpy
      } as any;

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      expect(setErrorSpy).toHaveBeenCalledWith('User already added');
    });

    it('should not modify the pending invitations when invitation fails', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ error }: any) => error({ error: { message: 'User already added' } })
      });

      component.selectedVehicle.set(vehicleMock);
      component.pendingInvitations.set([otherInvitationMock]);
      component.inviteUser('test@test.com');

      expect(component.pendingInvitations()).toEqual([otherInvitationMock]);
    });

    it('should show every message when the backend returns a list of errors', () => {
      const errorResponse = {
        error: { message: ['email must be an email', 'email is too long'] }
      };

      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ error }: any) => error(errorResponse)
      });

      const setErrorSpy = jasmine.createSpy('setError');

      component['userModal'] = {
        setSuccess: jasmine.createSpy('setSuccess'),
        setError: setErrorSpy
      } as any;

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      expect(setErrorSpy).toHaveBeenCalledWith('email must be an email. email is too long');
    });

    it('should show a generic message when the error has no message', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ error }: any) => error({ status: 0 })
      });

      const setErrorSpy = jasmine.createSpy('setError');

      component['userModal'] = {
        setSuccess: jasmine.createSpy('setSuccess'),
        setError: setErrorSpy
      } as any;

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      const genericMessage = TestBed.inject(VehicleMessagesService).users.errors.inviteFailed;

      expect(setErrorSpy).toHaveBeenCalledWith(genericMessage);
    });

    it('should not show the success message when invitation fails', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ error }: any) => error({ error: { message: 'User already added' } })
      });

      const setSuccessSpy = jasmine.createSpy('setSuccess');

      component['userModal'] = {
        setSuccess: setSuccessSpy,
        setError: jasmine.createSpy('setError')
      } as any;

      component.selectedVehicle.set(vehicleMock);
      component.inviteUser('test@test.com');

      expect(setSuccessSpy).not.toHaveBeenCalled();
    });

    it('should not call service if no vehicle is selected', () => {
      component.selectedVehicle.set(null);
      component.inviteUser('test@test.com');

      expect(vehicleServiceMock.inviteUser).not.toHaveBeenCalled();
    });

    it('should not call service if the selected vehicle has no id', () => {
      component.selectedVehicle.set(vehicleWithoutLocationMock);
      component.inviteUser('test@test.com');

      expect(vehicleServiceMock.inviteUser).not.toHaveBeenCalled();
    });

    it('should invite the user when the modal emits inviteUser', () => {
      vehicleServiceMock.inviteUser.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });
      VehicleModalServiceMock.activeModal.set(VehicleModalState.UserManagement);
      fixture.detectChanges();

      component.selectedVehicle.set(vehicleMock);

      const modal = fixture.debugElement.query(By.directive(ManageVehicleUsersModalComponent));
      modal.triggerEventHandler('inviteUser', 'test@test.com');

      expect(vehicleServiceMock.inviteUser).toHaveBeenCalledWith('123', 'test@test.com');
    });

  });

  describe('Pending invitations of the vehicle', () => {

    it('should load the pending invitations when the owner opens the modal', () => {
      vehicleServiceMock.getVehicleInvitations.and.returnValue({
        subscribe: ({ next }: any) => next([invitationMock])
      });

      component.openAddUserModal(ownedVehicleMock);

      expect(vehicleServiceMock.getVehicleInvitations).toHaveBeenCalledWith('123');
      expect(component.pendingInvitations()).toEqual([invitationMock]);
    });

    it('should not load the pending invitations when the user is not the owner', () => {
      component.openAddUserModal(vehicleMock);

      expect(vehicleServiceMock.getVehicleInvitations).not.toHaveBeenCalled();
      expect(component.pendingInvitations()).toEqual([]);
    });

    it('should not load the pending invitations when the vehicle has no id', () => {
      component.openAddUserModal({ ...vehicleWithoutLocationMock, userId: 'JordiTheBest' });

      expect(vehicleServiceMock.getVehicleInvitations).not.toHaveBeenCalled();
    });

    it('should clear the pending invitations of the previous vehicle when opening the modal', () => {
      component.pendingInvitations.set([invitationMock]);

      component.openAddUserModal(vehicleMock);

      expect(component.pendingInvitations()).toEqual([]);
    });

    it('should keep the list empty and log the error when loading fails', () => {
      const consoleSpy = spyOn(console, 'error');
      vehicleServiceMock.getVehicleInvitations.and.returnValue({
        subscribe: ({ error }: any) => error({ status: 500 })
      });

      component.openAddUserModal(ownedVehicleMock);

      expect(component.pendingInvitations()).toEqual([]);
      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should ignore a response that arrives after another vehicle was selected', () => {
      let deliver: (invitations: VehicleInvitation[]) => void = () => undefined;
      vehicleServiceMock.getVehicleInvitations.and.returnValue({
        subscribe: ({ next }: any) => { deliver = next; }
      });

      component.openAddUserModal(ownedVehicleMock);
      component.selectedVehicle.set({ ...vehicleMock, _id: 'other-vehicle' });
      deliver([invitationMock]);

      expect(component.pendingInvitations()).toEqual([]);
    });

    it('should pass the pending invitations to the user management modal', () => {
      VehicleModalServiceMock.activeModal.set(VehicleModalState.UserManagement);
      fixture.detectChanges();

      component.pendingInvitations.set([invitationMock]);
      fixture.detectChanges();

      const modal = fixture.debugElement.query(By.directive(ManageVehicleUsersModalComponent));

      expect(modal.componentInstance.pendingInvitations()).toEqual([invitationMock]);
    });

  });

  describe('Cancel invitation', () => {

    let setErrorSpy: jasmine.Spy;

    beforeEach(() => {
      setErrorSpy = jasmine.createSpy('setError');

      component['userModal'] = {
        setSuccess: jasmine.createSpy('setSuccess'),
        setError: setErrorSpy
      } as any;

      component.selectedVehicle.set(ownedVehicleMock);
      component.pendingInvitations.set([invitationMock, otherInvitationMock]);
    });

    it('should call cancelInvitation on VehicleService with the vehicle id and the invitation id', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });

      component.cancelInvitation('invitation-1');

      expect(vehicleServiceMock.cancelInvitation).toHaveBeenCalledWith('123', 'invitation-1');
    });

    it('should remove only the cancelled invitation from the list', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });

      component.cancelInvitation('invitation-1');

      expect(component.pendingInvitations()).toEqual([otherInvitationMock]);
    });

    it('should not show an error when the cancellation succeeds', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });

      component.cancelInvitation('invitation-1');

      expect(setErrorSpy).not.toHaveBeenCalled();
    });

    it('should keep the invitation and show the message of the backend when the request fails', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ error }: any) => error({ status: 500, error: { message: 'Server error' } })
      });

      component.cancelInvitation('invitation-1');

      expect(component.pendingInvitations()).toEqual([invitationMock, otherInvitationMock]);
      expect(setErrorSpy).toHaveBeenCalledWith('Server error');
    });

    it('should remove the invitation and show the message when it no longer exists', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ error }: any) => error({ status: 404, error: { message: 'Invitation not found' } })
      });

      component.cancelInvitation('invitation-1');

      expect(component.pendingInvitations()).toEqual([otherInvitationMock]);
      expect(setErrorSpy).toHaveBeenCalledWith('Invitation not found');
    });

    it('should show a generic message when the error has no message', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ error }: any) => error({ status: 0 })
      });

      component.cancelInvitation('invitation-1');

      const genericMessage = TestBed.inject(VehicleMessagesService).users.errors.cancelFailed;

      expect(setErrorSpy).toHaveBeenCalledWith(genericMessage);
      expect(component.pendingInvitations()).toEqual([invitationMock, otherInvitationMock]);
    });

    it('should not call service if no vehicle is selected', () => {
      component.selectedVehicle.set(null);

      component.cancelInvitation('invitation-1');

      expect(vehicleServiceMock.cancelInvitation).not.toHaveBeenCalled();
    });

    it('should not call service if the selected vehicle has no id', () => {
      component.selectedVehicle.set(vehicleWithoutLocationMock);

      component.cancelInvitation('invitation-1');

      expect(vehicleServiceMock.cancelInvitation).not.toHaveBeenCalled();
    });

    it('should cancel the invitation when the modal emits cancelInvitation', () => {
      vehicleServiceMock.cancelInvitation.and.returnValue({
        subscribe: ({ next }: any) => next(invitationMock)
      });
      VehicleModalServiceMock.activeModal.set(VehicleModalState.UserManagement);
      fixture.detectChanges();

      const modal = fixture.debugElement.query(By.directive(ManageVehicleUsersModalComponent));
      modal.triggerEventHandler('cancelInvitation', 'invitation-2');

      expect(vehicleServiceMock.cancelInvitation).toHaveBeenCalledWith('123', 'invitation-2');
    });

  });

  describe('Remove user from vehicle', () => {

    it('should call removeUserFromVehicle on VehicleService', () => {
      vehicleServiceMock.removeUserFromVehicle.and.returnValue({ subscribe: ({ next }: any) => next() });

      component.selectedVehicle.set(vehicleMock);
      component.removeUserFromVehicle('user-1');

      expect(vehicleServiceMock.removeUserFromVehicle).toHaveBeenCalledWith('123', 'user-1');
    });

    it('should close modal when removed user is current user', () => {
      vehicleServiceMock.removeUserFromVehicle.and.returnValue({ subscribe: ({ next }: any) => next() });
      authMock.currentUser = { uid: 'user-1' };

      component.selectedVehicle.set(vehicleMock);
      component.removeUserFromVehicle('user-1');

      expect(VehicleModalServiceMock.close).toHaveBeenCalled();
    });

    it('should update selectedVehicle when removed user is not current user', () => {
      const updatedVehicle: VehicleInterface = { ...vehicleMock, name: 'Ferrari Updated' };
      vehicleServiceMock.vehicles.set([updatedVehicle]);
      vehicleServiceMock.removeUserFromVehicle.and.returnValue({ subscribe: ({ next }: any) => next() });
      authMock.currentUser = { uid: 'someone-else' };

      component.selectedVehicle.set(vehicleMock);
      component.removeUserFromVehicle('user-2');

      expect(component.selectedVehicle()).toEqual(updatedVehicle);
    });

    it('should log error when request fails', () => {
      const consoleSpy = spyOn(console, 'error');
      vehicleServiceMock.removeUserFromVehicle.and.returnValue({ subscribe: ({ error }: any) => error('failed') });

      component.selectedVehicle.set(vehicleMock);
      component.removeUserFromVehicle('user-1');

      expect(consoleSpy).toHaveBeenCalled();
    });

    it('should not call service if no vehicle is selected', () => {
      vehicleServiceMock.removeUserFromVehicle = jasmine.createSpy('removeUserFromVehicle');

      component.selectedVehicle.set(null);
      component.removeUserFromVehicle('user-1');

      expect(vehicleServiceMock.removeUserFromVehicle).not.toHaveBeenCalled();
    });

  });

});
