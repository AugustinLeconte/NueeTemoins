import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EventAdminPage } from './event-admin.page';

describe('EventAdminPage', () => {
  let component: EventAdminPage;
  let fixture: ComponentFixture<EventAdminPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(EventAdminPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
