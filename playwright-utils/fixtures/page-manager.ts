import type { Page } from '@playwright/test';
import { PlaygroundPage } from '../pages/playground-page';
import { DynamicLoginComponent } from '../pages/dynamic-login-component';
import { FlakyLoaderComponent } from '../pages/flaky-loader-component';
import { MovingTargetComponent } from '../pages/moving-target-component';
import { InvisibleSuccessComponent } from '../pages/invisible-success-component';
import { ToastComponent } from '../pages/toast-component';
import { ApiInterceptComponent } from '../pages/api-intercept-component';
import { BookingPortalPage } from '../pages/booking-portal-page';

export class PageManager {
  readonly playgroundPage: PlaygroundPage;
  readonly dynamicLoginComponent: DynamicLoginComponent;
  readonly flakyLoaderComponent: FlakyLoaderComponent;
  readonly movingTargetComponent: MovingTargetComponent;
  readonly invisibleSuccessComponent: InvisibleSuccessComponent;
  readonly toastComponent: ToastComponent;
  readonly apiInterceptComponent: ApiInterceptComponent;
  readonly bookingPortalPage: BookingPortalPage;

  constructor(page: Page) {
    this.playgroundPage = new PlaygroundPage(page);
    this.dynamicLoginComponent = new DynamicLoginComponent(page);
    this.flakyLoaderComponent = new FlakyLoaderComponent(page);
    this.movingTargetComponent = new MovingTargetComponent(page);
    this.invisibleSuccessComponent = new InvisibleSuccessComponent(page);
    this.toastComponent = new ToastComponent(page);
    this.apiInterceptComponent = new ApiInterceptComponent(page);
    this.bookingPortalPage = new BookingPortalPage(page);
  }
}
