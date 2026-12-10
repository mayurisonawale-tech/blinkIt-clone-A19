import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product, ProductPayload } from '@core/models';
import { CatalogApiService } from '@core/services/catalog-api.service';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { AdminStore } from '@store/admin.store';
import { CatalogStore } from '@store/catalog.store';

interface ProductFormValue {
  productName: string;
  productDescription: string;
  productImage: string;
  productPrice: number | null;
}

@Component({
  selector: 'app-add-product',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, ModalComponent],
  templateUrl: './add-product.component.html',
  styleUrl: './add-product.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddProductComponent {
  protected readonly admin = inject(AdminStore);
  private readonly catalog = inject(CatalogStore);
  private readonly api = inject(CatalogApiService);
  private readonly fb = inject(NonNullableFormBuilder);

  /** `:categoryId` route param, bound by withComponentInputBinding(). */
  readonly categoryId = input.required<string>();

  /** rxResource (Angular 19): refetches automatically whenever categoryId changes. */
  protected readonly products = rxResource({
    request: () => this.categoryId(),
    loader: ({ request: categoryId }) => this.api.getProductsByCategory(categoryId),
  });

  /** Survives a page reload: looked up from the store instead of passed in memory. */
  protected readonly categoryName = computed(
    () => this.catalog.categories().find((c) => c._id === this.categoryId())?.categoryName ?? '',
  );

  /** linkedSignal (Angular 19): a writable success notice that resets when the category changes. */
  protected readonly notice = linkedSignal<string, string | null>({
    source: this.categoryId,
    computation: () => null,
  });

  /** The product open in the edit dialog, or null when it is closed. */
  protected readonly editing = signal<Product | null>(null);

  protected readonly addForm = this.createForm();
  protected readonly editForm = this.createForm();

  constructor() {
    this.admin.resetStatus();
    if (!this.catalog.categories().length) this.catalog.loadCategories();
  }

  protected submitAdd(): void {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }
    const payload = this.toPayload(this.addForm.getRawValue());
    this.admin.addProduct({
      categoryId: this.categoryId(),
      payload,
      onSuccess: () => {
        this.addForm.reset();
        this.notice.set(`“${payload.productName}” added.`);
        this.products.reload();
      },
    });
  }

  protected openEdit(product: Product): void {
    this.admin.resetStatus();
    this.editForm.setValue({
      productName: product.productName,
      productDescription: product.description,
      productImage: product.imageURL,
      productPrice: product.price,
    });
    this.editing.set(product);
  }

  protected closeEdit(): void {
    this.editing.set(null);
    this.editForm.reset();
  }

  protected submitEdit(): void {
    const product = this.editing();
    if (!product || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    const payload = this.toPayload(this.editForm.getRawValue());
    this.admin.editProduct({
      id: product._id,
      payload,
      onSuccess: () => {
        this.closeEdit();
        this.notice.set(`“${payload.productName}” updated.`);
        this.products.reload();
      },
    });
  }

  private createForm() {
    return this.fb.group({
      productName: ['', Validators.required],
      productDescription: ['', Validators.required],
      productImage: ['', Validators.required],
      productPrice: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    });
  }

  private toPayload(value: ProductFormValue): ProductPayload {
    return { ...value, productPrice: Number(value.productPrice) };
  }
}
