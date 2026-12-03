import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-legal-footer',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './legal-footer.component.html',
  styleUrls: ['./legal-footer.component.scss'],
})
export class LegalFooterComponent {}
