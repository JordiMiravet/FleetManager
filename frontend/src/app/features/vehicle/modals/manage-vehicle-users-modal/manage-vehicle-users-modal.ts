import { DatePipe } from '@angular/common';
import { Component, inject, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { VehicleInterface } from '../../models/vehicle';
import { VehicleInvitation } from '../../../invitations/models/invitation';
import { AuthorizationService } from '../../../../core/services/authorization/authorization-service';
import { VehicleMessagesService } from '../../i18n/vehicle-messages-service';
import { DeleteButtonComponent } from "../../../../shared/ui/buttons/delete-button/delete-button";

@Component({
  selector: 'app-manage-vehicle-users-modal',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    DeleteButtonComponent
  ],
  templateUrl: './manage-vehicle-users-modal.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './manage-vehicle-users-modal.scss',
})
export class ManageVehicleUsersModalComponent {

  private readonly permission = inject(AuthorizationService);
  private readonly messagesService = inject(VehicleMessagesService);
  
  public readonly usersMsg = this.messagesService.users;

  vehicle = input.required<VehicleInterface | null>();
  pendingInvitations = input<VehicleInvitation[]>([]);

  email = signal('');
  loading = signal(false);
  error = signal('');
  success = signal('');

  inviteUser = output<string>();
  cancelInvitation = output<string>();
  removeUser = output<string>();
  modalCancel = output<void>();

  isOwner(): boolean {
    return this.permission.isOwner(this.vehicle());
  }

  canRemove(userId: string): boolean {
    return this.permission.canRemove(this.vehicle(), userId);
  }

  onSubmit(): void {
    const emailValue = this.email().trim();

    this.success.set('');

    if (!emailValue) return this.error.set(this.usersMsg.errors.emailRequired);
    if (!this.isValidEmail(emailValue)) return this.error.set(this.usersMsg.errors.invalidEmail);

    this.error.set('');
    this.loading.set(true);
    this.inviteUser.emit(emailValue);
  }

  onCancelInvitation(invitationId: string): void {
    this.cancelInvitation.emit(invitationId);
  }
  
  onRemoveUser(userId: string): void {
    this.removeUser.emit(userId);
  }

  setSuccess(email: string): void {
    this.success.set(this.usersMsg.success.invitationSent(email));
    this.error.set('');
    this.email.set('');
    this.loading.set(false);
  }

  setError(message: string): void {
    this.error.set(message);
    this.success.set('');
    this.loading.set(false);
  }

  resetModal(): void {
    this.loading.set(false);
    this.error.set('');
    this.success.set('');
    this.email.set('');
  }

  onCancel(): void {
    this.modalCancel.emit();
    this.resetModal();
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
