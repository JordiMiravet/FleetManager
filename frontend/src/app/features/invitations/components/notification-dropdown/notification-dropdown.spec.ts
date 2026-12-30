import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationDropdownComponent } from './notification-dropdown';

@Component({
  selector: 'app-dropdown-host-test',
  imports: [ NotificationDropdownComponent ],
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <app-notification-dropdown [isEmpty]="isEmpty()">
      <p class="projected">Projected content</p>
    </app-notification-dropdown>
  `
})
class HostComponent {
  isEmpty = signal(false);
}

describe('NotificationDropdownComponent', () => {
  let component: NotificationDropdownComponent;
  let fixture: ComponentFixture<NotificationDropdownComponent>;

  const getEmptyMessage = (): HTMLElement | null => fixture.nativeElement.querySelector('.notification-dropdown__empty');
  const getBackdrop = (): HTMLElement | null => fixture.nativeElement.querySelector('.notification-dropdown__backdrop');
  const getPanel = (): HTMLElement | null => fixture.nativeElement.querySelector('.notification-dropdown');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ NotificationDropdownComponent ],
    }).compileComponents();

    fixture = TestBed.createComponent(NotificationDropdownComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('default inputs', () => {

    it('should be empty by default', () => {
      expect(component.isEmpty()).toBeTrue();
    });

    it('should have a default empty message', () => {
      expect(component.emptyMessage()).toBe('Nothing to show here');
    });

  });

  describe('rendering', () => {

    it('should render the backdrop and the panel as a section', () => {
      fixture.detectChanges();

      expect(getBackdrop()).not.toBeNull();
      expect(getPanel()?.tagName).toBe('SECTION');
    });

  });

  describe('empty state', () => {

    it('should show the empty message by default', () => {
      fixture.detectChanges();

      expect(getEmptyMessage()).toBeTruthy();
      expect(getEmptyMessage()?.textContent.trim()).toBe('Nothing to show here');
    });

    it('should show a custom empty message when provided', () => {
      fixture.componentRef.setInput('emptyMessage', 'No pending invitations');
      fixture.detectChanges();

      expect(getEmptyMessage()?.textContent.trim()).toBe('No pending invitations');
    });

    it('should not render the empty message when isEmpty is false', () => {
      fixture.componentRef.setInput('isEmpty', false);
      fixture.detectChanges();

      expect(getEmptyMessage()).toBeNull();
    });

    it('should keep rendering the panel when isEmpty is false', () => {
      fixture.componentRef.setInput('isEmpty', false);
      fixture.detectChanges();

      expect(getPanel()).not.toBeNull();
      expect(getPanel()?.textContent?.trim()).toBe('');
    });

    it('should render the empty message with role status', () => {
      fixture.detectChanges();

      expect(getEmptyMessage()?.getAttribute('role')).toBe('status');
    });

  });

  describe('closing behavior', () => {

    it('should emit close when the backdrop is clicked', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      getBackdrop()?.click();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should hide the backdrop from assistive technologies', () => {
      fixture.detectChanges();

      expect(getBackdrop()?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should emit close when Escape is pressed', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should not emit close when a key other than Escape is pressed', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should not emit close when clicking inside the panel content', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      getPanel()?.click();

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should emit close once per Escape key press', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(closeSpy).toHaveBeenCalledTimes(2);
    });

    it('should stop listening to Escape when the component is destroyed', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      fixture.destroy();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should not emit close when clicking the empty message', () => {
      fixture.detectChanges();
      const closeSpy = spyOn(component.panelClose, 'emit');

      getEmptyMessage()?.click();

      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('should emit close when onBackdropClick is called', () => {
      const closeSpy = spyOn(component.panelClose, 'emit');

      component.onBackdropClick();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit close when onEscapeKey is called', () => {
      const closeSpy = spyOn(component.panelClose, 'emit');

      component.onEscapeKey();

      expect(closeSpy).toHaveBeenCalledTimes(1);
    });

  });

  describe('content projection', () => {
    let hostFixture: ComponentFixture<HostComponent>;

    const getProjected = (): HTMLElement | null => hostFixture.nativeElement.querySelector('.projected');

    beforeEach(() => {
      hostFixture = TestBed.createComponent(HostComponent);
      hostFixture.detectChanges();
    });

    it('should render the projected content when isEmpty is false', () => {
      expect(getProjected()?.textContent?.trim()).toBe('Projected content');
    });

    it('should not render the projected content when isEmpty is true', () => {
      hostFixture.componentInstance.isEmpty.set(true);
      hostFixture.detectChanges();

      expect(getProjected()).toBeNull();
    });

    it('should render the projected content again when isEmpty changes back to false', () => {
      hostFixture.componentInstance.isEmpty.set(true);
      hostFixture.detectChanges();

      hostFixture.componentInstance.isEmpty.set(false);
      hostFixture.detectChanges();

      expect(getProjected()).not.toBeNull();
    });

  });

});