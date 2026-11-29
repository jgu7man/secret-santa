import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FacebookPixelService } from './core/services/facebook-pixel.service';
import { FooterComponent } from './components/footer/footer.component';
import { TopbarComponent } from './components/topbar/topbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TopbarComponent, FooterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly facebookPixel = inject(FacebookPixelService);

  public readonly title = 'secret-santa';
  protected readonly showTopbar = signal(true);

  ngOnInit(): void {
    this.updateTopbarVisibility(this.router.url);

    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd => event instanceof NavigationEnd
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((event) => {
        this.updateTopbarVisibility(event.urlAfterRedirects);
        this.facebookPixel.trackPageView();
      });
  }

  private updateTopbarVisibility(url: string): void {
    this.showTopbar.set(!url.startsWith('/event/'));
  }
}
