import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { UserCredential } from '@angular/fire/auth';
import { provideRouter, Router } from '@angular/router';
import { FormControl } from '@angular/forms';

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

  const fillForm = (): void => {
    component.formReg.setValue(validCredentials);
  };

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

    it('should render the register title in the legend', () => {
      expect(getLegend().textContent).toContain(component.formMsg.title.register);
    });

    it('should render the email input with its type and placeholder', () => {
      const input = getEmailInput();

      expect(input.type).toBe('email');
      expect(input.getAttribute('placeholder')).toBe(component.formMsg.fields.email.placeholder);
    });

    it('should render the password input with its type and placeholder', () => {
      const input = getPasswordInput();

      expect(input.type).toBe('password');
      expect(input.getAttribute('placeholder')).toBe(component.formMsg.fields.password.placeholder);
    });

    it('should render the labels of the email and password inputs', () => {
      const emailLabel = fixture.nativeElement.querySelector('label[for="emailRegister"]');
      const passwordLabel = fixture.nativeElement.querySelector('label[for="passwordRegister"]');

      expect(emailLabel.textContent.trim()).toBe(component.formMsg.fields.email.label);
      expect(passwordLabel.textContent.trim()).toBe(component.formMsg.fields.password.label);
    });

    it('should render the submit button with its text', () => {
      const button = getSubmitButton();

      expect(button.type).toBe('submit');
      expect(button.textContent?.trim()).toBe(component.formMsg.buttons.register);
    });

    it('should hide the field errors while the fields are untouched', () => {
      expect(getEmailError().hidden).toBeTrue();
      expect(getPasswordError().hidden).toBeTrue();
    });

    it('should set aria-invalid to false by default', () => {
      expect(getEmailInput().getAttribute('aria-invalid')).toBe('false');
      expect(getPasswordInput().getAttribute('aria-invalid')).toBe('false');
    });

    it('should set aria-invalid to true when the email is invalid and touched', () => {
      const emailControl = component.formReg.get('email');

      emailControl?.setValue('invalid-email');
      emailControl?.markAsTouched();
      fixture.detectChanges();

      expect(getEmailInput().getAttribute('aria-invalid')).toBe('true');
    });

    it('should link the inputs to their errors only when they are invalid and touched', () => {
      expect(getEmailInput().getAttribute('aria-describedby')).toBeNull();

      const emailControl = component.formReg.get('email');
      emailControl?.setValue('invalid-email');
      emailControl?.markAsTouched();
      fixture.detectChanges();

      expect(getEmailInput().getAttribute('aria-describedby')).toBe('register-email-error');
    });

    it('should not render the submit error by default', () => {
      expect(getSubmitError()).toBeNull();
    });

    it('should render the submit error as an alert', () => {
      component.errorSubmit = component.formMsg.errors.invalidCredentials;
      fixture.detectChanges();

      expect(getSubmitError().getAttribute('role')).toBe('alert');
    });

    it('should render the link to the login page', () => {
      const link = getLoginLink();

      expect(link.getAttribute('href')).toBe('/auth/login');
      expect(link.textContent?.trim()).toBe(component.formMsg.switch.toLogin.action);
      expect(link.getAttribute('aria-label')).toBe(component.formMsg.aria.switch.toLogin);
    });

    it('should render the required fields note', () => {
      expect(getNote().textContent?.trim()).toBe(component.formMsg.note);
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

    it('should call authService.register when the submit button is clicked with a valid form', () => {
      fillForm();
      fixture.detectChanges();

      getSubmitButton().click();

      expect(registerSpy).toHaveBeenCalledOnceWith(validCredentials);
    });

    it('should send the values typed in the inputs', () => {
      const emailInput = getEmailInput();
      const passwordInput = getPasswordInput();

      emailInput.value = validCredentials.email;
      emailInput.dispatchEvent(new Event('input'));
      passwordInput.value = validCredentials.password;
      passwordInput.dispatchEvent(new Event('input'));

      getSubmitButton().click();

      expect(registerSpy).toHaveBeenCalledOnceWith(validCredentials);
    });

    it('should show the field errors when the submit button is clicked with an empty form', () => {
      getSubmitButton().click();
      fixture.detectChanges();

      expect(getEmailError().hidden).toBeFalse();
      expect(getPasswordError().hidden).toBeFalse();
    });

    it('should not navigate when the form is invalid', () => {
      component.onSubmit();

      expect(navigateSpy).not.toHaveBeenCalled();
    });

    it('should not set errorSubmit when register succeeds', async () => {
      fillForm();

      component.onSubmit();
      await registerSpy.calls.mostRecent().returnValue;

      expect(component.errorSubmit).toBe('');
    });

    it('should log the error when register fails', fakeAsync(() => {
      const failure = new Error('Register failure');
      registerSpy.and.returnValue(Promise.reject(failure));
      fillForm();

      component.onSubmit();
      tick();

      expect(consoleSpy).toHaveBeenCalledOnceWith('Error:', failure);
    }));

    it('should set errorSubmit to invalidCredentials when the error has no code', fakeAsync(() => {
      registerSpy.and.returnValue(Promise.reject(new Error('Register failure')));
      fillForm();

      component.onSubmit();
      tick();

      expect(component.errorSubmit).toBe(component.formMsg.errors.invalidCredentials);
    }));

    it('should not navigate when register fails', fakeAsync(() => {
      registerSpy.and.returnValue(Promise.reject({ code: 'auth/email-already-in-use' }));
      fillForm();

      component.onSubmit();
      tick();

      expect(navigateSpy).not.toHaveBeenCalled();
    }));

    it('should render the submit error when the email is already in use', fakeAsync(() => {
      registerSpy.and.returnValue(Promise.reject({ code: 'auth/email-already-in-use' }));
      fillForm();

      component.onSubmit();
      tick();
      fixture.detectChanges();

      expect(getSubmitError().textContent).toContain(component.formMsg.errors.emailAlreadyExists);
    }));

    it('should expose the form controls', () => {
      expect(component.formControls.email).toBe(component.formReg.controls['email'] as FormControl);
      expect(component.formControls.password).toBe(component.formReg.controls['password'] as FormControl);
    });

  });

});
