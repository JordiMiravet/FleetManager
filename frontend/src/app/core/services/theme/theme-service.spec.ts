import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme-service';

describe('ThemeService', () => {
  let service: ThemeService;

  const createService = (storedValue?: string): ThemeService => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});

    if (storedValue !== undefined) localStorage.setItem('darkMode', storedValue);

    return TestBed.inject(ThemeService);
  };

  beforeEach(() => {
    localStorage.clear();
    document.body.classList.remove('dark-mode');

    service = createService();
  });

  afterEach(() => {
    document.body.classList.remove('dark-mode');
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('toggle', () => {

    it('should toggle dark mode state', () => {
      const initialValue = service.isDark();

      service.toggle();

      expect(service.isDark()).toBe(!initialValue);
    });

    it('should switch from dark to light mode', () => {
      service = createService('true');

      service.toggle();

      expect(service.isDark()).toBeFalse();
    });

    it('should switch back to dark mode when toggled twice', () => {
      service = createService('true');

      service.toggle();
      service.toggle();

      expect(service.isDark()).toBeTrue();
    });

  });

  describe('initialization', () => {

    it('should initialize dark mode as enabled when nothing is stored', () => {
      expect(service.isDark()).toBeTrue();
    });

    it('should initialize dark mode from local storage', () => {
      service = createService('false');

      expect(service.isDark()).toBeFalse();
    });

    it('should initialize dark mode as enabled when local storage says true', () => {
      service = createService('true');

      expect(service.isDark()).toBeTrue();
    });

    it('should initialize dark mode as disabled when the stored value is not true', () => {
      service = createService('invalid');

      expect(service.isDark()).toBeFalse();
    });

  });

  describe('dark mode effect', () => {

    it('should persist the initial state and add the body class', () => {
      TestBed.tick();

      expect(localStorage.getItem('darkMode')).toBe('true');
      expect(document.body.classList.contains('dark-mode')).toBeTrue();
    });

    it('should persist dark mode state and update body class', () => {
      service.isDark.set(false);
      TestBed.tick();

      expect(localStorage.getItem('darkMode')).toBe('false');
      expect(document.body.classList.contains('dark-mode')).toBeFalse();

      service.isDark.set(true);
      TestBed.tick();

      expect(localStorage.getItem('darkMode')).toBe('true');
      expect(document.body.classList.contains('dark-mode')).toBeTrue();
    });

    it('should update the storage and the body class when toggling', () => {
      TestBed.tick();

      service.toggle();
      TestBed.tick();

      expect(localStorage.getItem('darkMode')).toBe('false');
      expect(document.body.classList.contains('dark-mode')).toBeFalse();
    });

    it('should not leave the dark mode class when the stored value is false', () => {
      service = createService('false');
      TestBed.tick();

      expect(document.body.classList.contains('dark-mode')).toBeFalse();
    });

  });

});
