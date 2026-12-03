import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { LanguageService } from '../../i18n/language.service';
import { ProfileService } from '../../pages/profile/profile.service';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.component.html',
  styleUrls: ['../auth-form.scss'],
  imports: [ReactiveFormsModule, TranslocoPipe, RouterLink],
})
export class OnboardingComponent {
  private fb = inject(FormBuilder);
  private profiles = inject(ProfileService);
  private router = inject(Router);
  private lang = inject(LanguageService);

  public loading: boolean = false;
  public error: string = '';

  private countryCodes = ['FR', 'CL'];

  countries = computed(() => {
    const names = new Intl.DisplayNames([this.lang.current()], { type: 'region' });
    return this.countryCodes
      .map((code) => ({ code, name: names.of(code) ?? code }))
      .sort((a, b) => a.name.localeCompare(b.name, this.lang.current()));
  });

  languages = this.lang.supported;

  form = this.fb.nonNullable.group({
    pseudo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
    country: ['', Validators.required],
    language: [this.lang.current(), Validators.required],
    referralCode: [localStorage.getItem('nt_ref') ?? '', Validators.pattern(/^[A-Za-z0-9]{0,12}$/)],
    acceptTerms: [false, Validators.requiredTrue],
  });

  constructor() {
    this.form.controls.language.valueChanges.subscribe((l) => this.lang.set(l));
  }

  submit() {
    this.loading = true;
    this.error = '';
    const { referralCode, ...rest } = this.form.getRawValue();
    const payload = { ...rest, referralCode: referralCode.trim().toUpperCase() || undefined };

    this.profiles.create(payload).subscribe({
      next: () => {
        try {
          localStorage.removeItem('nt_ref');
        } catch {}
        this.router.navigate(['/home']);
      },
      error: (e: HttpErrorResponse) => {
        /* inchangé */
      },
    });
  }
}
