import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MELI_AFFILIATE_URL } from '../../core/config/meli-affiliate.config';

/** Affiliate call-to-action that invites participants to pick a gift on Mercado Libre. */
@Component({
  selector: 'app-meli-gift-ideas',
  standalone: true,
  templateUrl: './meli-gift-ideas.component.html',
  styleUrl: './meli-gift-ideas.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeliGiftIdeasComponent {
  protected readonly affiliateUrl = MELI_AFFILIATE_URL;
}
