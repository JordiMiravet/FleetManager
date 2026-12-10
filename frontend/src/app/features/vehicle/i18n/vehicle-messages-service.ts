import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class VehicleMessagesService {
  
  // Vehicle-view

  readonly header = {
    title: 'My Garage',
    actions: {
      create: 'Add Vehicle'
    }
  }

  readonly actions = {
    vehicle: {
      add: 'Add vehicle',
    }
  };

  // Vehicle-form-modal

  readonly form = {
    title: {
      create: 'Create Vehicle',
      edit: 'Edit Vehicle'
    },
    fields: {
      name: { label: 'Name *', placeholder: 'Vehicle Name' },
      model: { label: 'Model *', placeholder: 'Vehicle Model' },
      plate: { label: 'Plate *', placeholder: 'Vehicle Plate' },
      imageUrl: { label: 'Image URL', placeholder: 'https://example.com/car.jpg' }
    },
    buttons: {
      create: 'Create',
      update: 'Update',
      cancel: 'Cancel'
    },
    note: 'Fields marked with * are required',
    errors: {
      required: (field: string) => `${field} is required`,
      minLength: (field: string, length: number) => `${field} must be at least ${length} characters`,
      maxLength: (field: string, length: number) => `${field} cannot exceed ${length} characters`,
      invalidUrl: 'Please enter a valid URL'
    },
    aria: {
      nameInput: 'Vehicle Name input field',
      modelInput: 'Vehicle Model input field',
      plateInput: 'Vehicle Plate input field',
      imageUrlInput: 'Vehicle Image URL input field',
      createButton: 'Create vehicle',
      updateButton: 'Update vehicle',
      cancelButton: 'Cancel and close modal'
    }
  };

  // manage-vehicle-users-modal

  readonly users = {
    title: 'Share Vehicle',
    description: 'Manage the users with access to this vehicle. You can remove existing users, invite a new one by email or cancel a pending invitation. The invited user gets access when they accept the invitation.',
    fields: {
      invite: { label: 'Invite User *', placeholder: 'user@example.com' }
    },
    buttons: {
      invite: 'Send Invitation',
      inviting: 'Sending...',
      cancel: 'Cancel'
    },
    status: {
      noUsers: 'No users assigned',
      currentUsers: 'Current Users',
      pendingInvitations: 'Pending Invitations',
      noPendingInvitations: 'No pending invitations'
    },
    note: 'Fields marked with * are required',
    success: {
      invitationSent: (email: string) => `Invitation sent to ${email}`
    },
    errors: {
      emailRequired: 'Email is required',
      invalidEmail: 'Please enter a valid email',
      inviteFailed: 'The invitation could not be sent. Please try again.',
      cancelFailed: 'The invitation could not be cancelled. Please try again.'
    },
    aria: {
      inviteButton: 'Send invitation to share the vehicle',
      removeUser: (email: string) => `Remove user ${email}`,
      cancelInvitation: (email: string) => `Cancel invitation for ${email}`,
      cancelButton: 'Cancel and close modal'
    }
  };

  // vehicle-table-actions

  readonly tableActions = {
    searchPlaceholder: 'Search by name, model or plate',
    sortLabel: 'Sort by',
    sortOptions: {
      name: 'Vehicle Name',
      plate: 'License Plate',
      model: 'Model'
    },
    sortDir: {
      asc: 'Ascending',
      desc: 'Descending'
    },
    aria: {
      searchInput: 'Search vehicles',
      sortFieldSelect: 'Sort vehicles by field',
      sortDirButton: 'Toggle sort direction'
    }
  };

  // vehicle-table

  readonly table = {
    captionText: 'Vehicles list',
    headerText: {
      imgText: 'Img',
      nameText: 'Vehicle Name',
      plateText: 'License Plate',
      actionsText: 'Actions'
    }
  };

  // vehicle-table-pagination

  readonly pagination = {
    showingLabel: 'Showing',
    ofLabel: 'of',
    vehiclesLabel: 'vehicles',
    aria: {
      navigation: 'Vehicle table pagination',
      previousPage: 'Previous page',
      nextPage: 'Next page'
    }
  };

  // vehicle-selector

  readonly selectors = {
    vehicle: {
      label: 'Select Vehicle',
      allVehiclesOption: '-- All Vehicles --'
    }
  };

  // confirm-modal

  readonly confirm = {
    deleteVehicle: {
      title: 'Delete vehicle?',
      message: 'Are you sure you want to delete this vehicle? This action cannot be undone.'
    }
  };

  // vehicle-empty-state

  readonly emptyState = {
    text: 'There are no registered vehicles',
    button: 'Add Your First Vehicle',
    aria: {
      section: 'No vehicles registered'
    }
  };

}