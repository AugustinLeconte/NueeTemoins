import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrescosPage } from './frescos.page';

describe('FrescosPage', () => {
  let component: FrescosPage;
  let fixture: ComponentFixture<FrescosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FrescosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
