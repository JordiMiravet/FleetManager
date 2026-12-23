import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditButtonComponent } from './edit-button';

describe('EditButtonComponent', () => {
  let component: EditButtonComponent;
  let fixture: ComponentFixture<EditButtonComponent>;

  const getButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');
  const getIcon = (): HTMLElement => fixture.nativeElement.querySelector('i');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditButtonComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EditButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Template rendering', () => {

    it('should render button with correct attributes', () => {
      const button = getButton();

      expect(button).toBeTruthy();
      expect(button.getAttribute('type')).toBe('button');
      expect(button.classList.contains('edit-button')).toBeTrue();
      expect(button.getAttribute('aria-label')).toBe('Edit vehicle');
    });

    it('should render edit icon with correct classes', () => {
      const icon = getIcon();

      expect(icon.classList).toContain('pi');
      expect(icon.classList).toContain('pi-pen-to-square');
      expect(icon.classList).toContain('edit-button__icon');
    });

    it('should hide the icon from assistive technologies', () => {
      const icon = getIcon();

      expect(icon.getAttribute('aria-hidden')).toBe('true');
    });

  });

  describe('Output: edit', () => {

    it('should emit edit when onClick is called', () => {
      const emitSpy = spyOn(component.edit, 'emit');

      component.onClick();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit edit when button is clicked', () => {
      const emitSpy = spyOn(component.edit, 'emit');

      const button = getButton();
      button.click();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit edit once per click', () => {
      const emitSpy = spyOn(component.edit, 'emit');

      const button = getButton();
      button.click();
      button.click();

      expect(emitSpy).toHaveBeenCalledTimes(2);
    });

  });

});
