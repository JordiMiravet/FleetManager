import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateButtonComponent } from './create-button';

describe('CreateButtonComponent', () => {
  let component: CreateButtonComponent;
  let fixture: ComponentFixture<CreateButtonComponent>;

  const getButton = (): HTMLButtonElement => fixture.nativeElement.querySelector('button');

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateButtonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Default inputs', () => {

    it('should have a null createText by default', () => {
      expect(component.createText()).toBeNull();
    });

  });

  describe('Template rendering', () => {

    it('should render a button element with correct attributes', () => {
      const button = getButton();

      expect(button).toBeTruthy();
      expect(button.getAttribute('type')).toBe('button');
      expect(button.classList.contains('create-button')).toBeTrue();
    });

    it('should render text when input is provided', () => {
      fixture.componentRef.setInput('createText', 'Add vehicle');
      fixture.detectChanges();

      const button = getButton();

      expect(button.textContent?.trim()).toBe('Add vehicle');
    });

    it('should render empty text when input is null', () => {
      fixture.componentRef.setInput('createText', null);
      fixture.detectChanges();

      const button = getButton();

      expect(button.textContent?.trim()).toBe('');
    });

    it('should set aria-label from input', () => {
      fixture.componentRef.setInput('createText', 'Add vehicle');
      fixture.detectChanges();

      const button = getButton();

      expect(button.getAttribute('aria-label')).toBe('Add vehicle');
    });

    it('should not set aria-label when input is null', () => {
      fixture.componentRef.setInput('createText', null);
      fixture.detectChanges();

      const button = getButton();

      expect(button.getAttribute('aria-label')).toBeNull();
    });

  });

  describe('Output: create', () => {

    it('should emit create when onClick is called', () => {
      const emitSpy = spyOn(component.create, 'emit');

      component.onClick();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit create when button is clicked', () => {
      const emitSpy = spyOn(component.create, 'emit');

      const button = getButton();
      button.click();

      expect(emitSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit create once per click', () => {
      const emitSpy = spyOn(component.create, 'emit');

      const button = getButton();
      button.click();
      button.click();

      expect(emitSpy).toHaveBeenCalledTimes(2);
    });

  });

});
