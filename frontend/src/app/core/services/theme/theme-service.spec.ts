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

  });

  describe('initialization', () => {

    it('should initialize dark mode from local storage', () => {
      service = createService('false');

      expect(service.isDark()).toBeFalse();
    });

  });

  describe('dark mode effect', () => {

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

  });

});
