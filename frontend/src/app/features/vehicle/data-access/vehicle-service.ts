import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, tap, throwError } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { environment } from '../../../../environments/environment';

import { VehicleInterface } from '../models/vehicle';
import { loadMockVehicles, addMockVehicle, updateMockVehicle, updateMockLocation, deleteMockVehicle } from './mocks/vehicle-mock.helpers';
import { DataSourceService } from '../../../core/services/data-source/data-source-service';
import { VehicleInvitation } from '../../invitations/models/invitation';
import { createMockInvitation } from '../../invitations/data-access/mocks/invitation-mock.helpers';

@Injectable({
  providedIn: 'root',
})
export class VehicleService {

  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);
  private readonly dataSource = inject(DataSourceService);
  private readonly apiUrl = `${environment.apiUrl}/vehicles`;

  public vehicles = signal<VehicleInterface[]>([]);

  private get currentUserId(): string | undefined {
    return this.auth.currentUser?.uid;
  }

  loadVehicles(): void {
    if (this.dataSource.isMock()) return this.vehicles.set(loadMockVehicles(this.currentUserId));

    this.http.get<VehicleInterface[]>(this.apiUrl).subscribe({
      next: vehicles => this.vehicles.set(vehicles),
      error: err => {
        console.error('Load vehicles error', err);
        this.dataSource.reportApiFailure();
        this.vehicles.set(loadMockVehicles(this.currentUserId));
      }
    });
  }

  addVehicle(vehicle: VehicleInterface): void {
    if (this.dataSource.isMock()) {
      this.vehicles.update(list =>
        addMockVehicle(list, vehicle, this.currentUserId)
      );
      return;
    }

    this.http.post<VehicleInterface>(this.apiUrl, vehicle)
      .subscribe(vehicleCreated => 
        this.vehicles.update(list => [...list, vehicleCreated])
      );
  }

  updateVehicle(
    oldVehicle: VehicleInterface, 
    newVehicle: VehicleInterface
  ): void {
    if (this.dataSource.isMock()) {
      this.vehicles.update(list =>
        updateMockVehicle(list, oldVehicle, newVehicle)
      );
      return;
    }

    this.http.put<VehicleInterface>(`${this.apiUrl}/${oldVehicle._id}`, newVehicle)
      .subscribe(updatedVehicle => 
        this.vehicles.update(list =>
          list.map(v => v._id === oldVehicle._id 
            ? updatedVehicle 
            : v
          )
        )
      );
  }

  updateVehicleLocation(
    vehicle: VehicleInterface,
    location: { lat: number; lng: number }
  ): void {
    if (this.dataSource.isMock()) {
      this.vehicles.update(list =>
        updateMockLocation(list, vehicle, location)
      );
      return;
    }

    this.http.put<VehicleInterface>(`${this.apiUrl}/${vehicle._id}`, { location })
      .subscribe(updatedVehicle => 
        this.vehicles.update(list =>
          list.map(v => v._id === vehicle._id ? updatedVehicle : v)
        )
      );
  }

  deleteVehicle(vehicle: VehicleInterface): void {
    if (this.dataSource.isMock()) {
      this.vehicles.update(list =>
        deleteMockVehicle(list, vehicle)
      );
      return;
    }

    this.http.delete<void>(`${this.apiUrl}/${vehicle._id}`)
      .subscribe(() => 
        this.vehicles.update(list => list.filter(v => v._id !== vehicle._id))
      );
  }

  inviteUser(vehicleId: string, email: string): Observable<VehicleInvitation> {
    if (this.dataSource.isMock()) return this.inviteUserMock(vehicleId, email);

    return this.http.post<VehicleInvitation>(
      `${this.apiUrl}/${vehicleId}/invitations`,
      { email }
    );
  }

  removeUserFromVehicle(vehicleId: string, userId: string): Observable<void> {
    if (this.dataSource.isMock()) {
      this.removeUserLocally(vehicleId, userId);
      return of(undefined);
    }

    return this.http.delete<void>(
      `${this.apiUrl}/${vehicleId}/users/${userId}`
    ).pipe(
      tap(() => this.removeUserLocally(vehicleId, userId))
    );
  }

  private inviteUserMock(vehicleId: string, email: string): Observable<VehicleInvitation> {
    const vehicle = this.vehicles().find(item => item._id === vehicleId);

    if (!vehicle) {
      return throwError(() => new HttpErrorResponse({
        status: 404,
        statusText: 'Not Found',
        error: { message: 'Vehicle not found' }
      }));
    }

    const user = this.auth.currentUser;

    return of(createMockInvitation(vehicle, email, { uid: user?.uid, email: user?.email }));
  }

  private removeUserLocally(vehicleId: string, userId: string): void {
    if (this.currentUserId === userId) {
      this.vehicles.update(list =>
        list.filter(v => v._id !== vehicleId)
      );
      return;
    }

    this.vehicles.update(list => list.map(v => v._id === vehicleId
      ? { ...v, users: (v.users ?? []).filter(user => user.userId !== userId) }
      : v
    ));
  }

}
