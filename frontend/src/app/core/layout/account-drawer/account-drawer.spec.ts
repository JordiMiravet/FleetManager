import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccountDrawerComponent } from './account-drawer';

import { ThemeService } from '../../services/theme/theme-service';

describe('AccountDrawerComponent', () => {
  let component: AccountDrawerComponent;
  let fixture: ComponentFixture<AccountDrawerComponent>;

  let mockThemeService: jasmine.SpyObj<ThemeService>;

  const getTitle = (): HTMLElement => fixture.nativeElement.querySelector('.drawer__title');
  const getBackdrop = (): HTMLElement => fixture.nativeElement.querySelector('.drawer__backdrop');
  const getDialog = (): HTMLElement => fixture.nativeElement.querySelector('dialog.drawer');
  const getCloseButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('.drawer__close');
  const getMenuItems = (): NodeListOf<HTMLButtonElement> => fixture.nativeElement.querySelectorAll('.drawer__section:first-of-type .drawer__item');
  const getDarkModeToggle = (): HTMLElement => fixture.nativeElement.querySelector('app-dark-mode-toggle');
  const getLogoutButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('.drawer__item--danger');
  const getHiddenIcons = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('i[aria-hidden="true"]');
  const getIcons = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('i');
  const getDarkModeLabel = (): HTMLElement => fixture.nativeElement.querySelector('.drawer__label');
  const getButtons = (): NodeListOf<HTMLButtonElement> => fixture.nativeElement.querySelectorAll('button');

  beforeEach(async () => {
    mockThemeService = jasmine.createSpyObj<ThemeService>('ThemeService', ['toggle', 'isDark']);
    mockThemeService.isDark.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [AccountDrawerComponent],
      providers: [
        { provide: ThemeService, useValue: mockThemeService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AccountDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Template rendering', () => {

    it('should render the backdrop', () => {
      const backdrop = getBackdrop();

      expect(backdrop).toBeTruthy();
    });

    it('should render the dialog with role dialog', () => {
      const dialog = getDialog();

      expect(dialog).toBeTruthy();
      expect(dialog.getAttribute('role')).toBe('dialog');
    });

    it('should render the drawer title', () => {
      const title = getTitle();

      expect(title).toBeTruthy();
      expect(title.textContent.trim()).toBe(component.drawerMsg.title);
    });

    it('should render the close button', () => {
      const button = getCloseButton();

      expect(button).toBeTruthy();
    });

    it('should render all menu items', () => {
      const items = getMenuItems();

      expect(items).toHaveSize(4);
      expect(items[0].textContent).toContain(component.drawerMsg.items.editProfile);
      expect(items[1].textContent).toContain(component.drawerMsg.items.settings);
      expect(items[2].textContent).toContain(component.drawerMsg.items.language);
      expect(items[3].textContent).toContain(component.drawerMsg.items.darkMode);
    });

    it('should render the dark mode toggle', () => {
      const toggle = getDarkModeToggle();

      expect(toggle).toBeTruthy();
    });

    it('should render the logout button', () => {
      const button = getLogoutButton();

      expect(button).toBeTruthy();
      expect(button.textContent).toContain(component.drawerMsg.buttons.logout);
    });

    it('should render the dialog as modal', () => {
      const dialog = getDialog();

      expect(dialog.getAttribute('aria-modal')).toBe('true');
    });

    it('should render the icon of each menu item', () => {
      const items = getMenuItems();
      const expectedIcons = ['pi-user', 'pi-sliders-h', 'pi-globe', 'pi-moon'];

      expectedIcons.forEach((expectedIcon, index) => {
        expect(items[index].querySelector('i')?.classList).toContain(expectedIcon);
      });
    });

    it('should render the dark mode label next to its toggle', () => {
      const label = getDarkModeLabel();

      expect(label.textContent?.trim()).toBe(component.drawerMsg.items.darkMode);
    });

    it('should render every button with type button', () => {
      const buttons = getButtons();

      expect(buttons.length).toBeGreaterThan(0);

      buttons.forEach(button => {
        expect(button.getAttribute('type')).toBe('button');
      });
    });

    it('should render the logout icon', () => {
      const icon = getLogoutButton().querySelector('i');

      expect(icon?.classList).toContain('pi-sign-out');
    });

  });

  describe('Output: close', () => {

    it('should emit close when onClose is called', () => {
      const closeSpy = spyOn(component.drawerClose, 'emit');

      component.onClose();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit close when backdrop is clicked', () => {
      const closeSpy = spyOn(component.drawerClose, 'emit');

      const backdrop = getBackdrop();
      backdrop.click();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit close when close button is clicked', () => {
      const closeSpy = spyOn(component.drawerClose, 'emit');

      const button = getCloseButton();
      button.click();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should NOT emit logout when close button is clicked', () => {
      const logoutSpy = spyOn(component.logout, 'emit');

      const button = getCloseButton();
      button.click();

      expect(logoutSpy).not.toHaveBeenCalled();
    });

    it('should NOT emit close when clicking inside the dialog', () => {
      const closeSpy = spyOn(component.drawerClose, 'emit');

      const dialog = getDialog();
      dialog.click();

      expect(closeSpy).not.toHaveBeenCalled();
    });

  });

  describe('Output: logout', () => {

    it('should emit logout when onLogout is called', () => {
      const logoutSpy = spyOn(component.logout, 'emit');

      component.onLogout();

      expect(logoutSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit logout when logout button is clicked', () => {
      const logoutSpy = spyOn(component.logout, 'emit');

      const logoutButton = getLogoutButton();
      logoutButton.click();

      expect(logoutSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit close when logout button is clicked', () => {
      const closeSpy = spyOn(component.drawerClose, 'emit');

      const logoutButton = getLogoutButton();
      logoutButton.click();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should NOT emit logout when backdrop is clicked', () => {
      const logoutSpy = spyOn(component.logout, 'emit');

      const backdrop = getBackdrop();
      backdrop.click();

      expect(logoutSpy).not.toHaveBeenCalled();
    });

  });

  describe('onLogout method', () => {

    it('should emit both logout and close when onLogout is called', () => {
      const logoutSpy = spyOn(component.logout, 'emit');
      const closeSpy = spyOn(component.drawerClose, 'emit');

      component.onLogout();

      expect(logoutSpy).toHaveBeenCalledTimes(1);
      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit logout before close when onLogout is called', () => {
      const emitted: string[] = [];
      spyOn(component.logout, 'emit').and.callFake(() => { emitted.push('logout'); });
      spyOn(component.drawerClose, 'emit').and.callFake(() => { emitted.push('close'); });

      component.onLogout();

      expect(emitted).toEqual(['logout', 'close']);
    });

  });

  describe('Accessibility', () => {

    it('should have aria-hidden on backdrop', () => {
      const backdrop = getBackdrop()

      expect(backdrop.getAttribute('aria-hidden')).toBe('true');
    });

    it('should have aria-label on the dialog', () => {
      const dialog = getDialog();

      expect(dialog.getAttribute('aria-label')).toBe(component.drawerMsg.aria.drawer);
    });

    it('should have aria-label on the close button', () => {
      const button = getCloseButton();

      expect(button.getAttribute('aria-label')).toBe(component.drawerMsg.aria.closeButton);
    });

    it('should have aria-hidden on icons', () => {
      const hiddenIcons = getHiddenIcons();

      expect(hiddenIcons.length).toBeGreaterThan(0);

      hiddenIcons.forEach((icon: HTMLElement) => {
        expect(icon.getAttribute('aria-hidden')).toBe('true');
      });
    });

    it('should hide every icon from assistive technologies', () => {
      expect(getHiddenIcons().length).toBe(getIcons().length);
    });

  });

});
