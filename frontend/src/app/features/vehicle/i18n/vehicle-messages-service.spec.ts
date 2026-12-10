import { TestBed } from '@angular/core/testing';

import { VehicleMessagesService } from './vehicle-messages-service';

function expectMessages(actual: object, expected: Record<string, string>): void {
  Object.entries(expected).forEach(([key, value]) => {
    expect((actual as Record<string, unknown>)[key]).withContext(key).toBe(value);
  });
}

describe('VehicleMessagesService', () => {
  let service: VehicleMessagesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VehicleMessagesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('header and actions', () => {

    it('should have the header texts', () => {
      expect(service.header.title).toBe('My Garage');
      expect(service.header.actions.create).toBe('Add Vehicle');
    });

    it('should have the add vehicle action', () => {
      expect(service.actions.vehicle.add).toBe('Add vehicle');
    });

  });

  describe('form', () => {

    it('should have the titles', () => {
      expectMessages(service.form.title, { 
        create: 'Create Vehicle', 
        edit: 'Edit Vehicle' 
      });
    });

    it('should have the labels and placeholders of the fields', () => {
      expect(service.form.fields.name).toEqual({ 
        label: 'Name *', 
        placeholder: 'Vehicle Name' 
      });
      expect(service.form.fields.model).toEqual({ 
        label: 'Model *', 
        placeholder: 'Vehicle Model' 
      });
      expect(service.form.fields.plate).toEqual({ 
        label: 'Plate *', 
        placeholder: 'Vehicle Plate' 
      });
      expect(service.form.fields.imageUrl).toEqual({
        label: 'Image URL',
        placeholder: 'https://example.com/car.jpg'
      });
    });

    it('should have the buttons', () => {
      expectMessages(service.form.buttons, { 
        create: 'Create', 
        update: 'Update', 
        cancel: 'Cancel' 
      });
    });

    it('should expose the expected note message', () => {
      expect(service.form.note).toBe('Fields marked with * are required');
    });

    describe('errors', () => {

      it('should build the error messages', () => {
        expect(service.form.errors.required('Name')).toBe('Name is required');
        expect(service.form.errors.minLength('Name', 3)).toBe('Name must be at least 3 characters');
        expect(service.form.errors.maxLength('Name', 10)).toBe('Name cannot exceed 10 characters');
        expect(service.form.errors.invalidUrl).toBe('Please enter a valid URL');
      });

    });

    describe('aria', () => {

      it('should have the accessibility labels', () => {
        expectMessages(service.form.aria, {
          nameInput: 'Vehicle Name input field',
          modelInput: 'Vehicle Model input field',
          plateInput: 'Vehicle Plate input field',
          imageUrlInput: 'Vehicle Image URL input field',
          createButton: 'Create vehicle',
          updateButton: 'Update vehicle',
          cancelButton: 'Cancel and close modal'
        });
      });

    });

  });

  describe('users', () => {

    it('should talk about sharing and inviting in the title and the description', () => {
      expect(service.users.title).toBe('Share Vehicle');
      expect(service.users.description).toContain('invite a new one by email');
      expect(service.users.description).toContain('accept the invitation');
      expect(service.users.description).toContain('cancel a pending invitation');
    });

    it('should have the invite field', () => {
      expect(service.users.fields.invite).toEqual({
        label: 'Invite User *',
        placeholder: 'user@example.com'
      });
    });

    it('should have the buttons of the invitation', () => {
      expectMessages(service.users.buttons, {
        invite: 'Send Invitation',
        inviting: 'Sending...',
        cancel: 'Cancel'
      });
    });

    it('should have the status texts and the note', () => {
      expectMessages(service.users.status, {
        noUsers: 'No users assigned',
        currentUsers: 'Current Users'
      });
      expect(service.users.note).toBe('Fields marked with * are required');
    });

    it('should have the pending invitations texts', () => {
      expectMessages(service.users.status, {
        pendingInvitations: 'Pending Invitations',
        noPendingInvitations: 'No pending invitations'
      });
    });

    it('should build the confirmation of a sent invitation with the email', () => {
      expect(service.users.success.invitationSent('user@example.com'))
        .toBe('Invitation sent to user@example.com');
    });

    describe('errors', () => {

      it('should have the error messages', () => {
        expectMessages(service.users.errors, {
          emailRequired: 'Email is required',
          invalidEmail: 'Please enter a valid email',
          inviteFailed: 'The invitation could not be sent. Please try again.'
        });
      });

      it('should have the cancel error message', () => {
        expect(service.users.errors.cancelFailed).toBe('The invitation could not be cancelled. Please try again.');
      });
    
    });

    describe('aria', () => {

      it('should have the accessibility labels', () => {
        expect(service.users.aria.inviteButton).toBe('Send invitation to share the vehicle');
        expect(service.users.aria.removeUser('user@example.com')).toBe('Remove user user@example.com');
        expect(service.users.aria.cancelButton).toBe('Cancel and close modal');
      });

      it('should build the cancel invitation label with the email', () => {
        expect(service.users.aria.cancelInvitation('user@example.com')).toBe('Cancel invitation for user@example.com');
      });

    });

  });

  describe('tableActions', () => {

    it('should expose the expected search placeholder message', () => {
      expect(service.tableActions.searchPlaceholder).toBe('Search by name, model or plate');
    });

    it('should expose the expected sort label message', () => {
      expect(service.tableActions.sortLabel).toBe('Sort by');
    });

    it('should expose the expected sort option messages', () => {
      expect(service.tableActions.sortOptions).toEqual({
        name: 'Vehicle Name',
        plate: 'License Plate',
        model: 'Model',
      });
    });

    it('should expose the expected sort direction messages', () => {
      expect(service.tableActions.sortDir).toEqual({
        asc: 'Ascending',
        desc: 'Descending',
      });
    });

    it('should expose the expected accessibility messages', () => {
      expect(service.tableActions.aria).toEqual({
        searchInput: 'Search vehicles',
        sortFieldSelect: 'Sort vehicles by field',
        sortDirButton: 'Toggle sort direction',
      });
    });

  });

  describe('table', () => {

    it('should expose the expected messages', () => {
      expect(service.table).toEqual({
        captionText: 'Vehicles list',
        headerText: {
          imgText: 'Img',
          nameText: 'Vehicle Name',
          plateText: 'License Plate',
          actionsText: 'Actions',
        },
      });
    });

  });

  describe('pagination', () => {

    it('should expose the expected messages', () => {
      expect(service.pagination).toEqual({
        showingLabel: 'Showing',
        ofLabel: 'of',
        vehiclesLabel: 'vehicles',
        aria: {
          navigation: 'Vehicle table pagination',
          previousPage: 'Previous page',
          nextPage: 'Next page',
        },
      });
    });

  });

  describe('selectors', () => {

    it('should expose the expected messages', () => {
      expect(service.selectors).toEqual({
        vehicle: {
          label: 'Select Vehicle',
          allVehiclesOption: '-- All Vehicles --',
        },
      });
    });

  });

  describe('confirm', () => {

    it('should expose the expected messages', () => {
      expect(service.confirm).toEqual({
        deleteVehicle: {
          title: 'Delete vehicle?',
          message: 'Are you sure you want to delete this vehicle? This action cannot be undone.',
        },
      });
    });

  });

  describe('emptyState', () => {

    it('should expose the expected messages', () => {
      expect(service.emptyState).toEqual({
        text: 'There are no registered vehicles',
        button: 'Add Your First Vehicle',
        aria: {
          section: 'No vehicles registered',
        },
      });
    });
    
  });

});
