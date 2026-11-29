import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import {
  FACEBOOK_PIXEL_ID,
  FACEBOOK_PIXEL_SCRIPT_URL,
  FacebookPixelEvent,
} from '../config/facebook-pixel.config';

type FbqCommand = 'init' | 'track';

interface FbqFunction {
  (command: FbqCommand, ...args: readonly string[]): void;
  callMethod?: (command: FbqCommand, ...args: readonly string[]) => void;
  queue: unknown[];
  push: FbqFunction;
  loaded: boolean;
  version: string;
}

interface FacebookPixelWindow extends Window {
  fbq?: FbqFunction;
  _fbq?: FbqFunction;
}

/**
 * Loads the Meta Pixel once and reports a `PageView` for the initial load and every
 * client-side navigation. No-op on the server, in Karma and on localhost.
 */
@Injectable({ providedIn: 'root' })
export class FacebookPixelService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  private initialized = false;

  /** Initializes the pixel (idempotent) and tracks the current page view. */
  trackPageView(): void {
    const win = this.resolveWindow();
    if (!win) {
      return;
    }

    if (!this.initialized) {
      this.initialize(win);
      this.initialized = true;
    }

    win.fbq?.('track', FacebookPixelEvent.PAGE_VIEW);
  }

  private resolveWindow(): FacebookPixelWindow | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const win: FacebookPixelWindow | null = this.document.defaultView;
    if (!win || '__karma__' in win) {
      return null;
    }

    const isLocalhost = ['localhost', '127.0.0.1'].includes(
      win.location.hostname
    );
    return isLocalhost ? null : win;
  }

  private initialize(win: FacebookPixelWindow): void {
    if (!win.fbq) {
      const fbq = ((...args: readonly string[]) => {
        const [command, ...rest] = args as [FbqCommand, ...string[]];
        if (fbq.callMethod) {
          fbq.callMethod(command, ...rest);
        } else {
          fbq.queue.push(args);
        }
      }) as FbqFunction;
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      win.fbq = fbq;
      win._fbq ??= fbq;

      const script = this.document.createElement('script');
      script.async = true;
      script.src = FACEBOOK_PIXEL_SCRIPT_URL;
      this.document.head.appendChild(script);
    }

    win.fbq('init', FACEBOOK_PIXEL_ID);
  }
}
