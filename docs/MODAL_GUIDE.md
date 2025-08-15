# Complete Modal System Guide

## Overview

The modal system provides a reusable way to display detailed information about items in overlay dialogs instead of navigating to separate pages. This improves user experience by keeping context and reducing page loads.

## Components

### Modal Component (`app/components/Modal.tsx`)

A flexible, accessible modal component with the following features:

- **Keyboard Support**: ESC key closes the modal
- **Click Outside**: Clicking the backdrop closes the modal
- **Body Scroll Lock**: Prevents background scrolling when modal is open
- **Size Options**: `sm`, `md`, `lg`, `xl` sizes available
- **Accessibility**: Proper ARIA attributes and focus management

#### Props

```typescript
interface ModalProps {
  isOpen: boolean; // Controls modal visibility
  onClose: () => void; // Callback when modal should close
  title: string; // Modal header title
  children: React.ReactNode; // Modal content
  size?: "sm" | "md" | "lg" | "xl"; // Modal size (default: "md")
  showFooter?: boolean; // Show footer with buttons
  onOK?: () => void; // OK button callback
  onCancel?: () => void; // Cancel button callback (defaults to onClose)
  okText?: string; // OK button text (default: "OK")
  cancelText?: string; // Cancel button text (default: "Cancel")
  okButtonClass?: string; // OK button CSS classes
  cancelButtonClass?: string; // Cancel button CSS classes
  okButton?: React.ReactElement; // Custom OK button JSX element
  cancelButton?: React.ReactElement; // Custom Cancel button JSX element
}
```

### DetailView Component (`app/components/DetailView.tsx`)

A generic component for displaying object properties in a formatted layout.

#### Features

- **Automatic Field Formatting**: Converts camelCase/PascalCase to readable labels
- **Value Formatting**: Handles null, boolean, number, and string values
- **Field Exclusion**: Option to hide specific fields
- **Responsive Grid**: 2-column layout on larger screens, single column on mobile

#### Props

```typescript
interface DetailViewProps {
  data: Record<string, any>; // Object to display
  title?: string; // Optional section title
  excludeFields?: string[]; // Fields to hide from display
}
```

### useModal Hook (`app/hooks/useModal.ts`)

A custom hook for managing modal state and selected items.

#### Returns

```typescript
{
  isOpen: boolean;                           // Modal visibility state
  selectedItem: any | null;                  // Currently selected item
  data: Record<string, any> | undefined;    // Additional modal data
  openModal: (item?: any, data?: Record<string, any>) => void; // Open modal with item and data
  closeModal: () => void;                    // Close modal and clear data
  updateData: (newData: Record<string, any>) => void; // Update modal data
  modalId: string;                           // Modal identifier
}
```

## Usage Examples

### Basic Detail Modal

```tsx
import { Modal } from "~/components/Modal";
import { DetailView } from "~/components/DetailView";
import { useModal } from "~/hooks/useModal";

function SuppliersList() {
  const { isOpen, selectedItem, openModal, closeModal } = useModal();

  return (
    <>
      {/* Table with clickable items */}
      <button onClick={() => openModal(supplier)}>
        {supplier.CompanyName}
      </button>

      {/* Basic detail modal */}
      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        title={selectedItem ? `${selectedItem.CompanyName} Details` : "Supplier Details"}
        size="lg"
      >
        {selectedItem && <DetailView data={selectedItem} />}
      </Modal>
    </>
  );
}
```

### Confirmation Modal with Default Buttons

```tsx
function DeleteConfirmation() {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = () => {
    // Perform delete action
    console.log("Item deleted");
    setShowConfirm(false);
  };

  return (
    <>
      <button onClick={() => setShowConfirm(true)}>Delete Item</button>

      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="Confirm Delete"
        showFooter={true}
        onOK={handleDelete}
        okText="Delete"
        cancelText="Cancel"
        okButtonClass="bg-red-600 hover:bg-red-700 text-white"
        size="sm"
      >
        <p>Are you sure you want to delete this item? This action cannot be undone.</p>
      </Modal>
    </>
  );
}
```

### Custom Button Elements

```tsx
function EditItemModal() {
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await saveItem();
      setShowModal(false);
    } catch (error) {
      console.error("Save failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const customSaveButton = (
    <button 
      className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-md flex items-center"
      disabled={isLoading}
    >
      {isLoading ? (
        <>
          <span className="animate-spin material-icons mr-2">refresh</span>
          Saving...
        </>
      ) : (
        <>
          <span className="material-icons mr-2">save</span>
          Save Changes
        </>
      )}
    </button>
  );

  return (
    <>
      <button onClick={() => setShowModal(true)}>Edit Item</button>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Edit Item"
        showFooter={true}
        onOK={handleSave}
        okButton={customSaveButton}
        size="lg"
      >
        <form>
          <div className="space-y-4">
            <input
              type="text"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              placeholder="Enter item name"
            />
            <textarea
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
              rows={3}
              placeholder="Enter description"
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
```

## Multiple Modals

### Simple Approach: Multiple useModal Hooks

For components that need multiple modals, use separate `useModal` hooks:

```tsx
function SuppliersWithMultipleModals() {
  // Separate hook for each modal
  const detailModal = useModal();
  const editModal = useModal();
  const deleteModal = useModal();

  const handleEdit = (supplier: any) => {
    detailModal.closeModal(); // Close detail modal
    editModal.openModal(supplier);
  };

  const confirmDelete = () => {
    console.log("Deleting:", deleteModal.selectedItem);
    deleteModal.closeModal();
  };

  return (
    <>
      {/* Your table/list */}
      <table>
        <tbody>
          {suppliers.map(supplier => (
            <tr key={supplier.Id}>
              <td>
                <button onClick={() => detailModal.openModal(supplier)}>
                  {supplier.CompanyName}
                </button>
              </td>
              <td>
                <button onClick={() => handleEdit(supplier)}>Edit</button>
                <button onClick={() => deleteModal.openModal(supplier)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Detail Modal */}
      <Modal
        isOpen={detailModal.isOpen}
        onClose={detailModal.closeModal}
        title="Supplier Details"
        size="lg"
        showFooter={true}
        okButton={
          <button 
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            onClick={() => handleEdit(detailModal.selectedItem)}
          >
            Edit
          </button>
        }
      >
        {detailModal.selectedItem && (
          <DetailView data={detailModal.selectedItem} />
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModal.isOpen}
        onClose={editModal.closeModal}
        title="Edit Supplier"
        size="lg"
        showFooter={true}
        onOK={() => editModal.closeModal()}
        okText="Save Changes"
      >
        {editModal.selectedItem && (
          <form>
            <div className="space-y-4">
              <input
                type="text"
                defaultValue={editModal.selectedItem.CompanyName}
                className="w-full p-2 border rounded"
                placeholder="Company Name"
              />
              <input
                type="text"
                defaultValue={editModal.selectedItem.ContactName}
                className="w-full p-2 border rounded"
                placeholder="Contact Name"
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.closeModal}
        title="Confirm Delete"
        size="sm"
        showFooter={true}
        onOK={confirmDelete}
        okText="Delete"
        okButtonClass="bg-red-600 hover:bg-red-700 text-white"
      >
        <p>
          Are you sure you want to delete{" "}
          <strong>{deleteModal.selectedItem?.CompanyName}</strong>?
        </p>
        <p className="text-sm text-gray-500 mt-2">
          This action cannot be undone.
        </p>
      </Modal>
    </>
  );
}
```

### Advanced: Modal Manager (For Complex Apps)

For complex applications with many modals, use the ModalManager:

```tsx
// In your root component (app/root.tsx)
import { ModalManagerProvider } from "~/components/ModalManager";

export default function App() {
  return (
    <ModalManagerProvider>
      {/* Your app content */}
      <Outlet />
    </ModalManagerProvider>
  );
}

// In your component
import { ManagedModal } from "~/components/ModalManager";
import { useModal } from "~/hooks/useModal";

function SuppliersWithModalManager() {
  const detailModal = useModal();
  const editModal = useModal();
  const deleteModal = useModal();

  return (
    <>
      {/* Your content */}
      
      {/* Modals with automatic z-index management */}
      <ManagedModal
        modalId="supplier-details"
        isOpen={detailModal.isOpen}
        onClose={detailModal.closeModal}
        title="Supplier Details"
      >
        <DetailView data={detailModal.selectedItem} />
      </ManagedModal>

      <ManagedModal
        modalId="supplier-edit"
        isOpen={editModal.isOpen}
        onClose={editModal.closeModal}
        title="Edit Supplier"
      >
        <EditForm data={editModal.selectedItem} />
      </ManagedModal>

      <ManagedModal
        modalId="supplier-delete"
        isOpen={deleteModal.isOpen}
        onClose={deleteModal.closeModal}
        title="Confirm Delete"
      >
        <p>Delete supplier?</p>
      </ManagedModal>
    </>
  );
}
```

## Implementation in List Pages

All list pages (suppliers, products, customers, orders, employees) have been updated to use the modal system:

### Before (Navigation-based)

```tsx
<Link className="link" to={`/supplier/${supplier.Id}`}>
  {supplier.CompanyName}
</Link>
```

### After (Modal-based)

```tsx
<button
  className="link cursor-pointer text-blue-600 hover:text-blue-800"
  onClick={() => openModal(supplier)}
>
  {supplier.CompanyName}
</button>
```

## Features Comparison

| Feature | Single useModal | Multiple useModal | Modal Manager |
|---------|----------------|-------------------|---------------|
| Simplicity | ✅ | ✅ | ⚠️ |
| Multiple Modals | ❌ | ✅ | ✅ |
| Z-index Management | ❌ | Manual | ✅ |
| Body Scroll Management | ✅ | ✅ | ✅ |
| Memory Efficiency | ✅ | ✅ | ✅ |
| Type Safety | ✅ | ✅ | ✅ |

## Recommendations

- **Single modal**: Use `useModal`
- **Multiple modals**: Use multiple `useModal` hooks
- **Complex app with many modals**: Use `ModalManager` with `ManagedModal`

## Benefits

1. **Better UX**: Users stay on the same page, maintaining context
2. **Faster Loading**: No page navigation required
3. **Consistent Design**: Uniform modal appearance across all pages
4. **Mobile Friendly**: Responsive design works well on all screen sizes
5. **Accessibility**: Proper keyboard and screen reader support
6. **Flexible Button System**: Use default buttons or provide custom JSX elements
7. **Loading States**: Easy to implement loading states in custom buttons
8. **Multiple Actions**: Support for complex button layouts

## Styling

The modal uses Tailwind CSS classes and integrates with the existing design system:

- **Backdrop**: Semi-transparent black overlay
- **Modal**: White background with rounded corners and shadow
- **Header**: Clear title with close button
- **Content**: Scrollable area for long content
- **Responsive**: Adapts to different screen sizes

## Browser Support

The modal system works in all modern browsers and includes fallbacks for older browsers:

- Chrome/Edge 88+
- Firefox 85+
- Safari 14+
- Mobile browsers with modern JavaScript support

## Current Implementation Status

✅ **Available Now:**
- Enhanced `useModal` hook with data support
- Enhanced `Modal` component with z-index support
- `ModalManager` for complex applications

✅ **Working Examples:**
- All supplier/product/customer/order/employee pages use single modal
- Ready to upgrade to multiple modals when needed

## Quick Reference

### Simple Single Modal
```tsx
const { isOpen, selectedItem, openModal, closeModal } = useModal();

<Modal isOpen={isOpen} onClose={closeModal} title="Details">
  <DetailView data={selectedItem} />
</Modal>
```

### Multiple Modals
```tsx
const detailModal = useModal();
const editModal = useModal();
const deleteModal = useModal();

// Each modal is independent
<Modal isOpen={detailModal.isOpen} onClose={detailModal.closeModal} title="Details">
  <DetailView data={detailModal.selectedItem} />
</Modal>
```

### Modal with Custom Buttons
```tsx
<Modal
  isOpen={isOpen}
  onClose={closeModal}
  title="Custom Actions"
  showFooter={true}
  okButton={<CustomButton />}
  cancelButton={<CustomCancelButton />}
>
  <Content />
</Modal>
```