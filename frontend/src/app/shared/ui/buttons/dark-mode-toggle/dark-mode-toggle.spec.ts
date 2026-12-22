import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal, WritableSignal } from '@angular/core';

import { DarkModeToggleComponent } from './dark-mode-toggle';
import { ThemeService } from '../../../../core/services/theme/theme-service';

describe('DarkModeToggleComponent', () => {
  let component: DarkModeToggleComponent;
  let fixture: ComponentFixture<DarkModeToggleComponent>;
  let mockThemeService: { isDark: WritableSignal<boolean>; toggle: jasmine.Spy };

  const getToggle = (): HTMLButtonElement => fixture.nativeElement.querySelector('.toggle');
  const getIcon = (): HTMLElement => fixture.nativeElement.querySelector('i');

  const setDarkMode = (isDark: boolean): void => {
    mockThemeService.isDark.set(isDark);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    mockThemeService = {
      isDark: signal(false),
      toggle: jasmine.createSpy('toggle')
    };

    await TestBed.configureTestingModule({
      imports: [DarkModeToggleComponent],
      providers: [
        { provide: ThemeService, useValue: mockThemeService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DarkModeToggleComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Template rendering', () => {

    it('should render the toggle container', () => {
      const toggle = getToggle();

      expect(toggle).toBeTruthy();
    });

    it('should not have active class when isDark is false', () => {
      setDarkMode(false);
      const toggle = getToggle();

      expect(toggle.classList.contains('toggle--active')).toBeFalse();
    });

    it('should have active class when isDark is true', () => {
      setDarkMode(true);
      const toggle = getToggle();

      expect(toggle.classList.contains('toggle--active')).toBeTrue();
    });

    it('should set correct aria-checked attribute when dark mode is enabled', () => {
      setDarkMode(true);
      const toggle = getToggle();

      expect(toggle.getAttribute('aria-checked')).toBe('true');
    });

    it('should set correct aria-checked attribute when dark mode is disabled', () => {
      setDarkMode(false);
      const toggle = getToggle();

      expect(toggle.getAttribute('aria-checked')).toBe('false');
    });

    it('should set correct aria-label when dark mode is enabled', () => {
      setDarkMode(true);
      const toggle = getToggle();

      expect(toggle.getAttribute('aria-label')).toBe(component.messages.aria.disable);
    });

    it('should set correct aria-label when dark mode is disabled', () => {
      setDarkMode(false);
      const toggle = getToggle();

      expect(toggle.getAttribute('aria-label')).toBe(component.messages.aria.enable);
    });

    it('should render moon icon when dark mode is active', () => {
      setDarkMode(true);
      const icon = getIcon();

      expect(icon.classList.contains('pi-moon')).toBeTrue();
      expect(icon.classList.contains('pi-sun')).toBeFalse();
    });

    it('should render sun icon when dark mode is inactive', () => {
      setDarkMode(false);
      const icon = getIcon();

      expect(icon.classList.contains('pi-sun')).toBeTrue();
      expect(icon.classList.contains('pi-moon')).toBeFalse();
    });

  });

  describe('User interaction', () => {

    it('should call theme.toggle() when toggle() is executed', () => {
      component.toggle();

      expect(mockThemeService.toggle).toHaveBeenCalledTimes(1);
    });

    it('should call theme.toggle() when clicking the toggle', () => {
      const toggle = getToggle();
      toggle.click();

      expect(mockThemeService.toggle).toHaveBeenCalledTimes(1);
    });

  });

  describe('Accessibility', () => {

    it('should have role="switch"', () => {
      const toggle = getToggle();

      expect(toggle.getAttribute('role')).toBe('switch');
    });

  });

});
