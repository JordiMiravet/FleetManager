import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { UserCredential } from '@angular/fire/auth';
import { provideRouter, Router } from '@angular/router';

import { RegisterPageComponent } from './register';
import { AuthService } from '../../data-access/auth-service';

const userCredentialMock = {} as UserCredential;

const validCredentials = {
  email: 'test@example.com',
  password: '123456'
};

describe('RegisterPageComponent', () => {
  let component: RegisterPageComponent;
  let fixture: ComponentFixture<RegisterPageComponent>;
  let registerSpy: jasmine.Spy;
  let navigateSpy: jasmine.Spy;
  let consoleSpy: jasmine.Spy;

  const getSubmitButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');
  const getEmailError = (): HTMLElement => fixture.nativeElement.querySelector('#register-email-error');
  const getPasswordError = (): HTMLElement => fixture.nativeElement.querySelector('#register-password-error');
  const getSubmitError = (): HTMLElement => fixture.nativeElement.querySelector('.form__error--submit');
  const getEmailInput = (): HTMLInputElement => fixture.nativeElement.querySelector('#emailRegister');
  const getPasswordInput = (): HTMLInputElement => fixture.nativeElement.querySelector('#passwordRegister');
  const getLegend = (): HTMLElement => fixture.nativeElement.querySelector('.form__legend');
  const getLoginLink = (): HTMLAnchorElement => fixture.nativeElement.querySelector('.auth__link');
  const getNote = (): HTMLElement => fixture.nativeElement.querySelector('.auth__note');

  beforeEach(async () => {
    registerSpy = jasmine.createSpy('register').and.resolveTo(userCredentialMock);

    await TestBed.configureTestingModule({
      imports: [
        RegisterPageComponent,
      ],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { register: registerSpy } },
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterPageComponent);
    component = fixture.componentInstance;

    navigateSpy = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    consoleSpy = spyOn(console, 'error');

    fixture.detectChanges();
  });

  describe('Component creation', () => {

    it('should create', () => {
      expect(component).toBeTruthy();
    });

  });

  describe('Form initialization', () => {

    it('should initialize the register form', () => {
      expect(component.formReg).toBeTruthy();

      expect(component.formReg.get('email')).toBeTruthy();
      expect(component.formReg.get('password')).toBeTruthy();
    });

  });

  describe('Form validation', () => {

    it('should mark email as invalid when format is incorrect', () => {
      const emailControl = component.formReg.get('email');

      emailControl?.setValue('Hello');

      expect(emailControl?.invalid).toBeTruthy();
      expect(emailControl?.errors?.['email']).toBeTrue();
    });

    it('should mark email as invalid when pattern does not match', () => {
      const emailControl = component.formReg.get('email');

      emailControl?.setValue('jordi@gm.co');

      expect(emailControl?.invalid).toBeTrue();
      expect(emailControl?.errors?.['pattern']).toBeTruthy();
      expect(emailControl?.errors?.['email']).toBeUndefined();
    });

    it('should mark password as invalid when shorter than 6 characters', () => {
      const passwordControl = component.formReg.get('password');

      passwordControl?.setValue('12345');

      expect(passwordControl?.invalid).toBeTrue();
      expect(passwordControl?.errors).toBeTruthy();
      expect(passwordControl?.errors?.['minlength']).toBeTruthy();
    });

    it('should mark the form as invalid when empty', () => {
      component.formReg.get('email')?.setValue('');
      component.formReg.get('password')?.setValue('');

      expect(component.formReg.valid).toBeFalse();
    });

    it('should invalidate email when empty', () => {
      const emailControl = component.formReg.get('email');

      emailControl?.setValue('');

      expect(emailControl?.invalid).toBeTrue();
      expect(emailControl?.errors?.['required']).toBeTrue();
    });

    it('should invalidate password when empty', () => {
      const passwordControl = component.formReg.get('password');

      passwordControl?.setValue('');

      expect(passwordControl?.invalid).toBeTrue();
      expect(passwordControl?.errors?.['required']).toBeTrue();
    });

    it('should mark the form as valid with a valid email and password', () => {
      component.formReg.setValue(validCredentials);

      expect(component.formReg.valid).toBeTrue();
    });

    it('should accept a password with exactly 6 characters', () => {
      const passwordControl = component.formReg.get('password');

      passwordControl?.setValue('123456');

      expect(passwordControl?.valid).toBeTrue();
    });

    ['plainaddress', '@example.com', 'user@', 'user@example', 'user@ex.com', 'user@example.c'].forEach(email => {
      it(`should mark "${email}" as an invalid email`, () => {
        const emailControl = component.formReg.get('email');

        emailControl?.setValue(email);

        expect(emailControl?.invalid).toBeTrue();
      });
    });

    ['user@example.com', 'user.name@example.org', 'user_name-1@domain.es'].forEach(email => {
      it(`should mark "${email}" as a valid email`, () => {
        const emailControl = component.formReg.get('email');

        emailControl?.setValue(email);

        expect(emailControl?.valid).toBeTrue();
      });
    });

  });

  describe('Template rendering', () => {

    it('should enable submit button when form is valid', () => {
      const button = fixture.nativeElement.querySelector('button');

      component.formReg.get('email')?.setValue(validCredentials.email);
      component.formReg.get('password')?.setValue(validCredentials.password);
      fixture.detectChanges();

      expect(button.disabled).toBeFalse();
    });

    it('should show email error message when email is invalid and touched', () => {
      const emailControl = component.formReg.get('email');
      const errorMessageElement = getEmailError();

      emailControl?.setValue('invalid-email');
      emailControl?.markAsTouched();
      fixture.detectChanges();

      expect(emailControl?.invalid).toBeTrue();
      expect(emailControl?.touched).toBeTrue();
      expect(errorMessageElement.hidden).toBeFalse();
      expect(errorMessageElement.textContent).toContain(component.formMsg.errors.invalidEmail);
    });

    it('should show password error message when password is invalid and touched', () => {
      const passwordControl = component.formReg.get('password');
      const errorMessageElement = getPasswordError();

      passwordControl?.setValue('12345');
      passwordControl?.markAsTouched();
      fixture.detectChanges();

      expect(passwordControl?.invalid).toBeTrue();
      expect(passwordControl?.touched).toBeTrue();
      expect(errorMessageElement.hidden).toBeFalse();
      expect(errorMessageElement.textContent).toContain(component.formMsg.errors.invalidPassword(component.passwordMinLength));
    });

    it('should not show error messages when inputs are valid', () => {
      const emailControl = component.formReg.get('email');
      const passwordControl = component.formReg.get('password');

      emailControl?.setValue(validCredentials.email);
      passwordControl?.setValue(validCredentials.password);

      emailControl?.markAsTouched();
      passwordControl?.markAsTouched();

      fixture.detectChanges();

      const emailErrorElement = getEmailError();
      const passwordErrorElement = getPasswordError();

      expect(emailErrorElement.hidden).toBeTrue();
      expect(passwordErrorElement.hidden).toBeTrue();
    });

    it('should display submit error message when register fails', () => {
      component.errorSubmit = 'This email or password is invalid';
      fixture.detectChanges();

      const errorElement = getSubmitError();

      expect(errorElement).toBeTruthy();
      expect(errorElement.textContent).toContain('This email or password is invalid');
    });

  });

  describe('Interactions', () => {

    it('should call authService.register when form is valid', () => {
      component.formReg.get('email')?.setValue(validCredentials.email);
      component.formReg.get('password')?.setValue(validCredentials.password);

      expect(component.formReg.valid).toBeTrue();

      component.onSubmit();
      expect(registerSpy).toHaveBeenCalledOnceWith(validCredentials);
    });

    it('should navigate to home on successful register', async () => {
      component.formReg.get('email')?.setValue(validCredentials.email);
      component.formReg.get('password')?.setValue(validCredentials.password);

      component.onSubmit();
      await registerSpy.calls.mostRecent().returnValue;

      expect(navigateSpy).toHaveBeenCalledOnceWith(['']);
    });

    it('should mark all fields as touched when form is invalid', () => {
      spyOn(component.formReg, 'markAllAsTouched');

      component.formReg.get('email')?.setValue('');
      component.onSubmit();

      expect(component.formReg.markAllAsTouched).toHaveBeenCalled();
    });

    it('should not fail when form is invalid', () => {
      component.formReg.get('email')?.setValue('');
      component.formReg.get('password')?.setValue('');

      expect(component.formReg.invalid).toBeTrue();
      expect(() => component.onSubmit()).not.toThrow();
    });

    it('should set errorSubmit to emailAlreadyExists when email is already in use', fakeAsync(() => {
      registerSpy.and.returnValue(Promise.reject({ code: 'auth/email-already-in-use' }));

      component.formReg.get('email')?.setValue(validCredentials.email);
      component.formReg.get('password')?.setValue(validCredentials.password);

      component.onSubmit();
      tick();

      expect(component.errorSubmit).toBe(component.formMsg.errors.emailAlreadyExists);
    }));

    it('should set errorSubmit to invalidCredentials when register fails with unknown error', fakeAsync(() => {
      registerSpy.and.returnValue(Promise.reject({ code: 'auth/unknown-error' }));

      component.formReg.get('email')?.setValue(validCredentials.email);
      component.formReg.get('password')?.setValue(validCredentials.password);

      component.onSubmit();
      tick();

      expect(component.errorSubmit).toBe(component.formMsg.errors.invalidCredentials);
    }));

    it('should not call register service when form is invalid', () => {
      component.formReg.get('email')?.setValue('');
      component.formReg.get('password')?.setValue('');

      component.onSubmit();

      expect(registerSpy).not.toHaveBeenCalled();
    });

  });

});
