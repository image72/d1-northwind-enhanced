import React, { useEffect, useRef } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  showFooter?: boolean;
  onOK?: () => void;
  onCancel?: () => void;
  okText?: string;
  cancelText?: string;
  okButtonClass?: string;
  cancelButtonClass?: string;
  okButton?: React.ReactElement<{ onClick?: (e: React.MouseEvent) => void }>;
  cancelButton?: React.ReactElement<{
    onClick?: (e: React.MouseEvent) => void;
  }>;
  zIndex?: number;
  modalId?: string;
  preventBodyScroll?: boolean;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showFooter = false,
  onOK,
  onCancel,
  okText = "OK",
  cancelText = "Cancel",
  okButtonClass = "bg-indigo-600 hover:bg-indigo-700 text-white",
  cancelButtonClass = "bg-gray-300 hover:bg-gray-400 text-gray-700",
  okButton,
  cancelButton,
  zIndex = 50,
  modalId,
  preventBodyScroll = true,
}: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      if (preventBodyScroll) {
        document.body.style.overflow = "hidden";
      }
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      if (preventBodyScroll) {
        document.body.style.overflow = "unset";
      }
    };
  }, [isOpen, onClose, preventBodyScroll]);

  const handleBackdropClick = (event: React.MouseEvent) => {
    if (event.target === modalRef.current) {
      onClose();
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      onClose();
    }
  };

  const handleOK = () => {
    if (onOK) {
      onOK();
    }
  };

  // Clone custom buttons with event handlers
  const renderCancelButton = () => {
    if (cancelButton) {
      const originalOnClick = (cancelButton.props as any)?.onClick;
      return React.cloneElement(cancelButton, {
        onClick: (e: React.MouseEvent) => {
          // Call original onClick if it exists
          if (originalOnClick) {
            originalOnClick(e);
          }
          // Then call our handler
          handleCancel();
        },
      } as any);
    }

    return (
      <button
        onClick={handleCancel}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${cancelButtonClass}`}
      >
        {cancelText}
      </button>
    );
  };

  const renderOKButton = () => {
    if (okButton) {
      const originalOnClick = (okButton.props as any)?.onClick;
      return React.cloneElement(okButton, {
        onClick: (e: React.MouseEvent) => {
          // Call original onClick if it exists
          if (originalOnClick) {
            originalOnClick(e);
          }
          // Then call our handler
          handleOK();
        },
      } as any);
    }

    if (onOK) {
      return (
        <button
          onClick={handleOK}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${okButtonClass}`}
        >
          {okText}
        </button>
      );
    }

    return null;
  };

  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className={`fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 p-4`}
      style={{ zIndex: zIndex }}
      onClick={handleBackdropClick}
      data-modal-id={modalId}
    >
      <div
        className={`bg-white rounded-lg shadow-xl w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Close modal"
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* Content */}
        <div
          className={`p-6 overflow-y-auto ${
            showFooter ? "max-h-[calc(90vh-180px)]" : "max-h-[calc(90vh-120px)]"
          }`}
        >
          {children}
        </div>

        {/* Footer */}
        {showFooter && (
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
            {renderCancelButton()}
            {renderOKButton()}
          </div>
        )}
      </div>
    </div>
  );
}
