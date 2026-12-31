import { createContext, PropsWithChildren, useContext, useState } from "react";

interface ModalContextType {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export function ModalProvider({ children }: PropsWithChildren) {
  const [open, setOpen] = useState<boolean>(false);

  return (
    <ModalContext value={{ open, setOpen }}>
      {children}
    </ModalContext>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
}