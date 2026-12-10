import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '@store/cart.store';
import { CatalogStore } from '@store/catalog.store';

@Component({
  selector: 'app-products',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './products.component.html',
  styleUrl: './products.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductsComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly cart = inject(CartStore);

  /** `:categoryId` route param, bound by withComponentInputBinding(). */
  readonly categoryId = input.required<string>();

  constructor() {
    // Passing the signal (not its value): products reload whenever the id changes.
    this.catalog.loadProductsFor(this.categoryId);
    if (!this.catalog.categories().length) this.catalog.loadCategories();
  }
}
