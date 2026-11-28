import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LangTabsComponent } from './lang-tabs.component';

describe('LangTabsComponent', () => {
  let component: LangTabsComponent;
  let fixture: ComponentFixture<LangTabsComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(LangTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
