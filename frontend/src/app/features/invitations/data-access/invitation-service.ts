import { Injectable, signal, computed, effect, inject, untracked } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

import { environment } from '../../../../environments/environment';
import { AuthService } from '../../auth/data-access/auth-service';
import { DataSourceService } from '../../../core/services/data-source/data-source-service';
import { VehicleService } from '../../vehicle/data-access/vehicle-service';
import { VehicleInvitation } from '../models/invitation';
import { InvitationStatus } from '../enums/invitation-status.enum';
import { MOCK_INVITATIONS } from './mocks/invitation-data.mock';
import { addMockInvitedVehicle } from './mocks/invitation-mock.helpers';

@Injectable({
  providedIn: 'root',
})
export class InvitationService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly dataSource = inject(DataSourceService);
  private readonly vehicleService = inject(VehicleService);
  private readonly apiUrl = `${environment.apiUrl}/invitations`;

  private readonly _invitations = signal<VehicleInvitation[]>([]);

  public readonly invitations = this._invitations.asReadonly();

  public readonly pendingInvitations = computed(() =>
    this._invitations().filter((invitation) => invitation.status === InvitationStatus.Pending),
  );

  public readonly pendingCount = computed(() => this.pendingInvitations().length);

  constructor() {
    effect(() => {
      const isLogged = this.auth.isLogged();

      untracked(() => {
        if (isLogged) {
          this.loadInvitations();
        } else {
          this._invitations.set([]);
        }
      });
    });
  }

  loadInvitations(): void {
    if (this.dataSource.isMock()) return this._invitations.set(MOCK_INVITATIONS);

    this.http.get<VehicleInvitation[]>(this.apiUrl).subscribe({
      next: (invitations) => this._invitations.set(invitations),
      error: (error) => {
        console.error('Load invitations error', error);
        this.dataSource.reportApiFailure();
        this._invitations.set(MOCK_INVITATIONS);
      },
    });
  }

  acceptInvitation(id: string): void {
    if (this.dataSource.isMock()) {
      this.acceptMockInvitation(id);
      return;
    }

    this.http.post<VehicleInvitation>(`${this.apiUrl}/${id}/accept`, {}).subscribe({
      next: () => {
        this.removeInvitation(id);
        this.vehicleService.loadVehicles();
      },
      error: (error) => this.handleAnswerError('Accept', id, error),
    });
  }

  declineInvitation(id: string): void {
    if (this.dataSource.isMock()) {
      this.removeInvitation(id);
      return;
    }

    this.http.post<VehicleInvitation>(`${this.apiUrl}/${id}/decline`, {}).subscribe({
      next: () => this.removeInvitation(id),
      error: (error) => this.handleAnswerError('Decline', id, error),
    });
  }

  private acceptMockInvitation(id: string): void {
    const invitation = this._invitations().find((item) => item._id === id);
    if (!invitation) return;

    this.vehicleService.vehicles.update((vehicles) =>
      addMockInvitedVehicle(vehicles, invitation, this.auth.user()?.uid),
    );
    this.removeInvitation(id);
  }

  private handleAnswerError(action: string, id: string, error: HttpErrorResponse): void {
    console.error(`${action} invitation error`, error);

    if (error.status === 404) this.removeInvitation(id);
  }

  private removeInvitation(id: string): void {
    this._invitations.update((invitations) =>
      invitations.filter((invitation) => invitation._id !== id),
    );
  }
}
