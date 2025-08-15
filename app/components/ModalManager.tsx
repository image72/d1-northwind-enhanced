import React, { createContext, useContext, useState, useCallback, useEffect } from "react";

interface ModalConfig {
  id: string;
  zIndex: number;
  preventBodyScroll: boolean;
}

interface ModalManagerContextType {
  registerModal: (id: string, config?: Partial<ModalConfig>) => number;
  unregisterModal: (id: string) => void;
  getModalZIndex: (id: string) => number;
  getOpenModalsCount: () => number;
  isTopModal: (id: string) => boolean;
}

const ModalManagerContext = createContext<ModalManagerContextType | null>(null);

export function ModalManagerProvider({ children }: { children: React.ReactNode }) {
  const [modals, setModals] = useState<Map<string, ModalConfig>>(new Map());
  const [modalStack, setModalStack] = useState<string[]>([]);

  const registerModal = useCallback((id: string, config: Partial<ModalConfig> = {}) => {
    const baseZIndex = 50;
    const currentCount = modalStack.length;
    const zIndex = config.zIndex || (baseZIndex + currentCount * 10);

    const modalConfig: ModalConfig = {
      id,
      zIndex,
      preventBodyScroll: config.preventBodyScroll ?? true,
    };

    setModals(prev => new Map(prev).set(id, modalConfig));
    setModalStack(prev => [...prev.filter(modalId => modalId !== id), id]);

    return zIndex;
  }, [modalStack.length]);

  const unregisterModal = useCallback((id: string) => {
    setModals(prev => {
      const newMap = new Map(prev);
      newMap.delete(id);
      return newMap;
    });
    setModalStack(prev => prev.filter(modalId => modalId !== id));
  }, []);

  const getModalZIndex = useCallback((id: string) => {
    return modals.get(id)?.zIndex || 50;
  }, [modals]);

  const getOpenModalsCount = useCallback(() => {
    return modalStack.length;
  }, [modalStack.length]);

  const isTopModal = useCallback((id: string) => {
    return modalStack[modalStack.length - 1] === id;
  }, [modalStack]);

  // Manage body scroll based on open modals
  useEffect(() => {
    const hasScrollPreventingModals = Array.from(modals.values()).some(
      modal => modal.preventBodyScroll && modalStack.includes(modal.id)
    );

    if (hasScrollPreventingModals) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [modals, modalStack]);

  const value: ModalManagerContextType = {
    registerModal,
    unregisterModal,
    getModalZIndex,
    getOpenModalsCount,
    isTopModal,
  };

  return (
    <ModalManagerContext.Provider value={value}>
      {children}
    </ModalManagerContext.Provider>
  );
}

export function useModalManager() {
  const context = useContext(ModalManagerContext);
  if (!context) {
    throw new Error("useModalManager must be used within a ModalManagerProvider");
  }
  return context;
}

// Enhanced Modal component that integrates with ModalManager
export function ManagedModal(props: Parameters<typeof import("./Modal").Modal>[0] & { modalId: string }) {
  const { modalId, isOpen, ...modalProps } = props;
  const modalManager = useModalManager();
  const [zIndex, setZIndex] = useState(50);

  useEffect(() => {
    if (isOpen) {
      const z = modalManager.registerModal(modalId);
      setZIndex(z);
    } else {
      modalManager.unregisterModal(modalId);
    }

    return () => {
      modalManager.unregisterModal(modalId);
    };
  }, [isOpen, modalId, modalManager]);

  // Import Modal component dynamically to avoid circular dependency
  const Modal = require("./Modal").Modal;

  return (
    <Modal
      {...modalProps}
      isOpen={isOpen}
      zIndex={zIndex}
      modalId={modalId}
      preventBodyScroll={false} // Let ModalManager handle body scroll
    />
  );
}