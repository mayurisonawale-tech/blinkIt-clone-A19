import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Category } from '@core/models';
import { ModalComponent } from '@shared/components/modal/modal.component';
import { AdminStore } from '@store/admin.store';
import { CatalogStore } from '@store/catalog.store';

@Component({
  selector: 'app-add-category',
  imports: [ReactiveFormsModule, RouterLink, ModalComponent],
  templateUrl: './add-category.component.html',
  styleUrl: './add-category.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCategoryComponent {
  protected readonly catalog = inject(CatalogStore);
  protected readonly admin = inject(AdminStore);
  private readonly fb = inject(NonNullableFormBuilder);

  /** The category open in the edit dialog, or null when it is closed. */
  protected readonly editing = signal<Category | null>(null);

  protected readonly addForm = this.createForm();
  protected readonly editForm = this.createForm();

  constructor() {
    this.admin.resetStatus();
    this.catalog.loadCategories();
  }

  protected submitAdd(): void {
    if (this.addForm.invalid) {
      this.addForm.markAllAsTouched();
      return;
    }
    this.admin.addCategory({
      ...this.addForm.getRawValue(),
      onSuccess: () => this.addForm.reset(),
    });
  }

  protected openEdit(category: Category, event: Event): void {
    // The card itself links to the product list; don't follow it.
    event.stopPropagation();
    event.preventDefault();
    this.admin.resetStatus();
    this.editForm.setValue({
      categoryName: category.categoryName,
      categoryDescription: category.Description,
      categoryImage: category.ImageURL,
    });
    this.editing.set(category);
  }

  protected closeEdit(): void {
    this.editing.set(null);
    this.editForm.reset();
  }

  protected submitEdit(): void {
    const category = this.editing();
    if (!category || this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }
    this.admin.editCategory({
      id: category._id,
      payload: this.editForm.getRawValue(),
      onSuccess: () => this.closeEdit(),
    });
  }

  private createForm() {
    return this.fb.group({
      categoryName: ['', Validators.required],
      categoryDescription: ['', Validators.required],
      categoryImage: ['', Validators.required],
    });
  }
}
