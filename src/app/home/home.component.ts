import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '@store/auth.store';

interface Tile {
  icon: string;
  label: string;
}

interface Feature {
  icon: string;
  title: string;
  copy: string;
}

const CATEGORY_TILES: readonly Tile[] = [
  { icon: '🥬', label: 'Fresh Vegetables' },
  { icon: '🍎', label: 'Fruits' },
  { icon: '🥛', label: 'Dairy & Eggs' },
  { icon: '🍞', label: 'Bakery' },
  { icon: '🥤', label: 'Cold Drinks' },
  { icon: '🍿', label: 'Snacks' },
  { icon: '🧴', label: 'Personal Care' },
  { icon: '🧹', label: 'Home Essentials' },
];

const FEATURES: readonly Feature[] = [
  {
    icon: '⚡',
    title: 'Delivered in minutes',
    copy: 'Stores stocked near you, so your order arrives while the kettle is still boiling.',
  },
  {
    icon: '🥗',
    title: 'Farm fresh, every day',
    copy: 'Produce sourced daily and quality-checked before it reaches your door.',
  },
  {
    icon: '🏷️',
    title: 'Prices that stay low',
    copy: 'Everyday value on thousands of products, with no surprise checkout fees.',
  },
  {
    icon: '↩️',
    title: 'Easy returns',
    copy: 'Not happy with an item? Flag it at delivery and we will make it right.',
  },
];

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  /** Replaces the old BehaviorSubject subscription: a signal from the store, no unsubscribe needed. */
  protected readonly isLoggedIn = inject(AuthStore).isUserLoggedIn;

  protected readonly categories = CATEGORY_TILES;
  protected readonly features = FEATURES;
}
