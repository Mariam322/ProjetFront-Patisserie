import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProfileComponenets } from './profile-componenets';

describe('ProfileComponenets', () => {
  let component: ProfileComponenets;
  let fixture: ComponentFixture<ProfileComponenets>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProfileComponenets]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProfileComponenets);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
