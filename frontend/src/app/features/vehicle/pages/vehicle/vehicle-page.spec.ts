import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Auth } from '@angular/fire/auth';
import { signal } from '@angular/core';

import { VehiclePageComponent } from './vehicle-page';
import { VehicleViewComponent } from '../../components/vehicle-view/vehicle-view';

import { InvitationService } from '../../../invitations/data-access/invitation-service';
import { VehicleInvitation } from '../../../invitations/models/invitation';

const invitationServiceMock = {
  invitations: signal<VehicleInvitation[]>([]),
};

describe('VehiclePageComponent', () => {
  let component: VehiclePageComponent;
  let fixture: ComponentFixture<VehiclePageComponent>;

  const authMock = {
    currentUser: {
      uid: 'JordiTheBest',
      getIdToken: () => Promise.resolve('MyToken')
    }
  };

  const getVehicleViewComponent = (): HTMLElement | null => fixture.nativeElement.querySelector('app-vehicle-view');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ VehiclePageComponent ],
      providers: [
        { provide: Auth, useValue: authMock },
        { provide: InvitationService, useValue: invitationServiceMock },
        provideHttpClient(withXhr()),
        provideHttpClientTesting()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(VehiclePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Child components rendering', () => {

    it('should render app-vehicle-view element', () => {
      const vehicleViewComponent = getVehicleViewComponent();

      expect(vehicleViewComponent).toBeTruthy();
    });

    it('should render VehicleViewComponent', () => {
      const child = fixture.debugElement.query(By.directive(VehicleViewComponent));
      
      expect(child).toBeTruthy();
    });

  });

});
