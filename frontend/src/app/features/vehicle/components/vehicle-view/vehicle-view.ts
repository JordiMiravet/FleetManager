import { Component, computed, inject, OnInit, signal, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Auth } from '@angular/fire/auth';

import { VehicleInterface } from '../../models/vehicle';
import { GeolocationService } from '../../../../core/services/geolocation/geolocation-service';
import { VehicleService } from '../../data-access/vehicle-service';
import { VehicleMessagesService } from '../../i18n/vehicle-messages-service';

import { VehicleModalService} from '../../state/vehicle-modal-service';
import { VehicleModalState } from '../../enums/vehicle-modal-state.enum';
import { ConfirmModalComponent } from "../../../../shared/ui/modals/confirm-modal/confirm-modal";
import { VehicleFormModalComponent } from "../../modals/vehicle-form-modal/vehicle-form-modal";
import { ManageVehicleUsersModalComponent } from '../../modals/manage-vehicle-users-modal/manage-vehicle-users-modal';

import { VehicleTableComponent } from "../vehicle-table/vehicle-table";
import { VehicleEmptyStateComponent } from "../vehicle-empty-state/vehicle-empty-state";
import { VehicleTableActionsComponent } from '../vehicle-table-actions/vehicle-table-actions';
import { VehicleFilterState } from '../../types/vehicle-filter-state';
import { VehicleTablePaginationComponent } from "../vehicle-table-pagination/vehicle-table-pagination";
import { CreateButtonComponent } from "../../../../shared/ui/buttons/create-button/create-button";
import { getApiErrorMessage } from '../../utils/api-error-message';
import { AuthorizationService } from '../../../../core/services/authorization/authorization-service';
import { VehicleInvitation } from '../../../invitations/models/invitation';

@Component({
  selector: 'app-vehicle-view',
  standalone: true,
  imports: [
    VehicleTableComponent,
    VehicleTableActionsComponent,
    VehicleEmptyStateComponent,
    VehicleFormModalComponent,
    CreateButtonComponent,
    ConfirmModalComponent,
    ManageVehicleUsersModalComponent,
    VehicleTablePaginationComponent
  ],
  templateUrl: './vehicle-view.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './vehicle-view.scss',
})
export class VehicleViewComponent implements OnInit {
  
  @ViewChild(ManageVehicleUsersModalComponent) userModal?: ManageVehicleUsersModalComponent;

  private readonly auth = inject(Auth);
  private readonly geo = inject(GeolocationService);
  private readonly vehicleService = inject(VehicleService);
  private readonly messagesService = inject(VehicleMessagesService);
  private readonly permission = inject(AuthorizationService);

  public modalState = inject(VehicleModalService);

  public vehicleList = this.vehicleService.vehicles;
  public selectedVehicle = signal<VehicleInterface | null>(null);
  public pendingInvitations = signal<VehicleInvitation[]>([]);
  public VehicleModalState = VehicleModalState;

  public filterState = signal<VehicleFilterState>({
    query: '',
    sortField: 'name',
    sortDir: 'asc'
  });

  public filteredVehicles = computed(() => {
    const { query, sortField, sortDir } = this.filterState();
    let list = [...this.vehicleList()];

    if (query.trim()) {
      const searchText = query.toLowerCase();
      list = list.filter(v =>
        v.name.toLowerCase().includes(searchText) ||
        v.model.toLowerCase().includes(searchText) ||
        v.plate.toLowerCase().includes(searchText)
      );
    }

    list.sort((a, b) => {
      const valueA = (a[sortField] ?? '').toLowerCase();
      const valueB = (b[sortField] ?? '').toLowerCase();

      return sortDir === 'asc'
        ? valueA.localeCompare(valueB)
        : valueB.localeCompare(valueA);
    });

    return list;
  });

  public readonly headerMsg = this.messagesService.header;
  public readonly confirmMsg = this.messagesService.confirm;

  ngOnInit(): void {
    this.vehicleService.loadVehicles();
  }

  onFilterChange(state: VehicleFilterState): void {
    this.filterState.set(state);
  }

  async saveVehicle(vehicleData: VehicleInterface): Promise<void> {
    if (this.modalState.formMode() === 'create') {
      await this.createVehicle(vehicleData);
    } else if (this.modalState.formMode() === 'edit') {
      this.updateVehicle(vehicleData);
    }

    this.modalState.close();
  }

  private async createVehicle(vehicleData: VehicleInterface): Promise<void> {
    const location = await this.resolveLocation(vehicleData.location);

    const vehicleToSend = {
      ...vehicleData,
      location
    };

    this.vehicleService.addVehicle(vehicleToSend);
  }

  private updateVehicle(vehicleData: VehicleInterface): void {
    const originalVehicle = this.modalState.selectedVehicle();
    if (!originalVehicle) return;

    const vehicleToUpdate = {
      ...vehicleData,
      location: originalVehicle.location
    };

    this.vehicleService.updateVehicle(originalVehicle, vehicleToUpdate);
  }

  private async resolveLocation(
    location?: { lat: number; lng: number }
  ): Promise<{ lat: number; lng: number }> {
    if (location) return location;

    try {
      const [lat, lng] = await this.geo.getCurrentLocation();
      return { lat, lng };
    } catch {
      return { lat: 41.402, lng: 2.194 };
    }
  }

  confirmDeleteVehicle(): void {
    const vehicle = this.modalState.selectedVehicle();
    if (vehicle) this.vehicleService.deleteVehicle(vehicle);
  
    this.modalState.close();
  }

  openAddUserModal(vehicle: VehicleInterface): void {
    this.selectedVehicle.set(vehicle);
    this.pendingInvitations.set([]);
    this.modalState.activeModal.set(VehicleModalState.UserManagement);

    if (this.permission.isOwner(vehicle)) this.loadPendingInvitations(vehicle);
  }

  inviteUser(email: string): void {
    const vehicle = this.selectedVehicle();
    if (!vehicle?._id) return;

    this.vehicleService.inviteUser(vehicle._id, email).subscribe({
      next: invitation => {
        this.pendingInvitations.update(invitations => [invitation, ...invitations]);
        this.userModal?.setSuccess(email);
      },
      error: (error: unknown) => this.userModal?.setError(
        getApiErrorMessage(error, this.messagesService.users.errors.inviteFailed)
      )
    });
  }

  cancelInvitation(invitationId: string): void {
    const vehicle = this.selectedVehicle();
    if (!vehicle?._id) return;

    this.vehicleService.cancelInvitation(vehicle._id, invitationId).subscribe({
      next: () => this.removePendingInvitation(invitationId),
      error: (error: unknown) => {
        if ((error as { status?: number } | null)?.status === 404) {
          this.removePendingInvitation(invitationId);
        }

        this.userModal?.setError(
          getApiErrorMessage(error, this.messagesService.users.errors.cancelFailed)
        );
      }
    });
  }

  private loadPendingInvitations(vehicle: VehicleInterface): void {
    if (!vehicle._id) return;

    this.vehicleService.getVehicleInvitations(vehicle._id).subscribe({
      next: invitations => {
        if (this.selectedVehicle()?._id === vehicle._id) this.pendingInvitations.set(invitations);
      },
      error: (error: unknown) => console.error('Load vehicle invitations error', error)
    });
  }

  private removePendingInvitation(invitationId: string): void {
    this.pendingInvitations.update(invitations =>
      invitations.filter(invitation => invitation._id !== invitationId)
    );
  }

  removeUserFromVehicle(userId: string): void {
    const vehicle = this.selectedVehicle();
    if (!vehicle?._id) return;

    this.vehicleService.removeUserFromVehicle(vehicle._id, userId).subscribe({
      next: () => {
        const currentUserId = this.auth.currentUser?.uid;

        if (currentUserId === userId) {
          this.modalState.close();
        } else {
          const updatedVehicle = this.vehicleList().find(v => v._id === vehicle._id);
          if (updatedVehicle) {
            this.selectedVehicle.set(updatedVehicle);
          }
        }
      },
      error: (err) => {
        console.error('Error:', err);
      }
    });
  }

}
