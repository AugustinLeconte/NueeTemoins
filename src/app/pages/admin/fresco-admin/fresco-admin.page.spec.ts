import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FrescoAdminPage } from './fresco-admin.page';

describe('FrescoAdminPage', () => {
  let component: FrescoAdminPage;
  let fixture: ComponentFixture<FrescoAdminPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(FrescoAdminPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
