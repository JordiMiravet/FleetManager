import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationComponent } from './navigation';
import { ChangeDetectionStrategy, Component, isSignal, signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '../../../features/auth/data-access/auth-service';

class MockAuthService {
  isLogged = signal(false);
}

@Component({
  selector: 'app-page-test',
  changeDetection: ChangeDetectionStrategy.Eager,
  template: '<p>Page</p>'
})
class PageComponent {}

describe('NavigationComponent', () => {
  let component: NavigationComponent;
  let fixture: ComponentFixture<NavigationComponent>;
  let authService: MockAuthService;

  const getNav = (): HTMLElement | null => fixture.nativeElement.querySelector('nav');
  const getLinksList = (): HTMLElement | null => fixture.nativeElement.querySelector('.navbar__links');
  const getLinks = (): NodeListOf<HTMLAnchorElement> => fixture.nativeElement.querySelectorAll('.navbar__links li a');
  const getIcons = (): NodeListOf<HTMLElement> => fixture.nativeElement.querySelectorAll('.navbar__links li a i');
  const getLinkIcon = (link: HTMLAnchorElement): HTMLElement | null => link.querySelector('i');
  const getLinkLabel = (link: HTMLAnchorElement): HTMLElement | null => link.querySelector('.navbar__label');
  const getItems = (): NodeListOf<HTMLLIElement> => fixture.nativeElement.querySelectorAll('.navbar__links li');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavigationComponent],
      providers: [
        provideRouter([
          { path: '**', component: PageComponent }
        ]),
        { provide: AuthService, useClass: MockAuthService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(NavigationComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as unknown as MockAuthService;
    fixture.detectChanges();
  });

  function setLoggedIn(value: boolean): void {
    authService.isLogged.set(value);
    fixture.detectChanges();
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Template rendering', () => {

    it('should render the nav element with correct role and aria-label', () => {
      const navElement = getNav();

      expect(navElement?.getAttribute('role')).toBe('navigation');
      expect(navElement?.getAttribute('aria-label')).toBe(component.navigationMsg.aria.nav);
    });

    it('should render the links list when user is logged', () => {
      setLoggedIn(true);

      const unorderListElement = getLinksList();
      expect(unorderListElement).toBeTruthy();
    });

    it('should NOT render links list when user is not logged', () => {
      setLoggedIn(false);

      const unorderListElement = getLinksList();
      expect(unorderListElement).toBeFalsy();
    });

    it('should render all navigation links when user is logged', () => {
      setLoggedIn(true);

      const links = getLinks();
      expect(links).toHaveSize(4);
    });

    it('should have correct routerLink for each navigation link', () => {
      setLoggedIn(true);

      const links = getLinks();
      const expectedLinks = ['/', '/map', '/calendar', '/graphics'];

      links.forEach((link: HTMLAnchorElement, index: number) => {
        expect(link.getAttribute('href')).toBe(expectedLinks[index]);
      });
    });

    it('should render correct icons and labels for each link', () => {
      setLoggedIn(true);

      const links = getLinks();
      const expectedIcons = ['pi-home', 'pi-map', 'pi-calendar', 'pi-chart-bar'];
      const expectedLabels = [
        component.navigationMsg.links.home,
        component.navigationMsg.links.map,
        component.navigationMsg.links.calendar,
        component.navigationMsg.links.graphics
      ];

      links.forEach((link: HTMLAnchorElement, index: number) => {
        const icon = getLinkIcon(link);
        expect(icon).toBeTruthy();
        expect(icon?.className).toContain('pi');
        expect(icon?.className).toContain(expectedIcons[index]);

        const span = getLinkLabel(link);
        expect(span?.textContent?.trim()).toBe(expectedLabels[index]);
      });
    });

    it('should render one list item per navigation link', () => {
      setLoggedIn(true);

      expect(getItems()).toHaveSize(4);
    });

    it('should render every link with the navbar__link class', () => {
      setLoggedIn(true);

      getLinks().forEach((link: HTMLAnchorElement) => {
        expect(link.classList).toContain('navbar__link');
      });
    });

    it('should render every icon with the navbar__icon class', () => {
      setLoggedIn(true);

      getIcons().forEach((icon: HTMLElement) => {
        expect(icon.classList).toContain('navbar__icon');
      });
    });

  });

  describe('Auth signal', () => {

    it('should expose isLogged signal', () => {
      expect(isSignal(component.isLogged)).toBeTrue();
      expect(component.isLogged()).toBeFalse();
    });

    it('should react to isLogged changes', () => {
      setLoggedIn(false);
      expect(getLinksList()).toBeFalsy();

      setLoggedIn(true);
      expect(getLinksList()).toBeTruthy();
    });

  });

  describe('Accessibility', () => {

    it('should set aria-current to page only on the active link', async () => {
      setLoggedIn(true);

      await TestBed.inject(Router).navigateByUrl('/map');
      await fixture.whenStable();
      fixture.detectChanges();

      const ariaCurrentValues = Array.from(getLinks()).map(link => link.getAttribute('aria-current'));

      expect(ariaCurrentValues).toEqual([null, 'page', null, null]);
    });

    it('should set aria-current to page on the home link when the route is the root', async () => {
      setLoggedIn(true);

      const router = TestBed.inject(Router);
      await router.navigateByUrl('/map');
      await router.navigateByUrl('/');
      await fixture.whenStable();
      fixture.detectChanges();

      const ariaCurrentValues = Array.from(getLinks()).map(link => link.getAttribute('aria-current'));

      expect(ariaCurrentValues).toEqual(['page', null, null, null]);
    });

    it('should have aria-hidden on all nav icons', () => {
      setLoggedIn(true);

      const icons = getIcons();

      icons.forEach((icon: HTMLElement) => {
        expect(icon.getAttribute('aria-hidden')).toBe('true');
      });
    });

  });

});
