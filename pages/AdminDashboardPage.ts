import { Locator, Page } from '@playwright/test';

export class AdminDashboardPage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly salesChart: Locator;
  readonly latestOrdersHeading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pageTitle = page.getByTestId('page-title');
    // No data-test on the chart canvas; it's the only <canvas> on this page.
    this.salesChart = page.locator('canvas.chart');
    this.latestOrdersHeading = page.getByRole('heading', { name: 'Latest orders', level: 2 });
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin/dashboard');
    // The dashboard's own <h1 data-test="page-title"> ("Sales over the years") is the same
    // data-test used by other admin pages, so it only distinguishes this page while it's the one
    // rendered -- fine here since this is a fresh navigation.
    await this.pageTitle.waitFor({ state: 'visible' });
  }
}
