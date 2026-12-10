import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartStore } from '@store/cart.store';

@Component({
  selector: 'app-cart',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CartComponent {
  protected readonly cart = inject(CartStore);
  protected readonly checkoutMessage = signal<string | null>(null);

  constructor() {
    // Pick up changes made in another tab or device.
    this.cart.reload();
  }

  protected checkout(): void {
    this.checkoutMessage.set('Checkout is coming soon — your cart is saved in the meantime.');
  }
}
