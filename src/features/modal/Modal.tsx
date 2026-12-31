import { PropsWithChildren } from "react";
import { createPortal } from "react-dom";
import { DraggableFrame } from "../draggableFrame/DraggableFrame";
import styles from "./Modal.module.css";
import { ModalProvider, useModal } from "./ModalContext";

export type IconType = "Kingdom" | "History" | "Info" | "Leave" | "Undo" | "EndTurn" | "EndPhase" | "Coins" | "Coffers" | "Actions" | "Villagers" | "Buys" | "Cleanup" | "Ellipsis" | "Triangle" | "Eye" | "Add";

export const ToggleableIconButton = ({ icon, title, toggled, onClick, animation }: { icon: IconType, title: string, toggled: boolean, onClick: () => void, animation: "flip" | "rotate" }) => {
  const rotateClass = animation === "flip" ? styles.flip : styles.rotate;
  const iconClass = `${styles.iconButton} icon icon${icon} ${styles.toggleable} ${toggled ? styles.toggled : styles.untoggled} ${rotateClass}`;
  return (
    <button className={iconClass} title={title} onClick={onClick}>
    </button>
  );
}

export const IconButton = ({ icon, title, lit, onClick, disabled = false }: { icon: IconType, title: string, lit: boolean, onClick: () => void, disabled?: boolean }) => {
  return (
    <button disabled={disabled} className={`${styles.iconButton} icon icon${icon} ${lit && styles.lit}`} title={title} onClick={onClick}>
    </button>
  );
}

export const Icon = ({ icon, title }: { icon: IconType, title: string }) => {
  return (
    <i className={`${styles.iconButton} iconSmall icon${icon}`} title={title}>
    </i>
  );
}

export const ModalButton = ({ ...props }: PropsWithChildren<{ text?: string, icon?: IconType, title: string }>) => {
  return <ModalProvider>
    <ModalButtonImpl {...props} />
  </ModalProvider>
}

const ModalButtonImpl = ({ text, icon, title, children }: PropsWithChildren<{ text?: string, icon?: IconType, title: string }>) => {
  const { open, setOpen } = useModal();
  return (
    <>
      {icon ? <IconButton icon={icon} lit={false} title={title} onClick={() => setOpen(true)} />
        : <button title={title} onClick={() => setOpen(true)}>{text ?? ""}</button>}
      <Modal showing={open} close={() => setOpen(false)}>
        {children}
      </Modal>
    </>
  )
}

export const Modal = ({ showing, close, children }: PropsWithChildren<{ showing: boolean, close: () => void }>) => {
  if (!showing) {
    return;
  }
  const portalRoot = document.getElementById("inner-portal-root");

  return (
    portalRoot && createPortal(
      <div className={styles.modalOverlay} onClick={close}>
        {children}
      </div>,
      portalRoot,
    ))
}

export const PersistentModal = ({ children }: PropsWithChildren<{}>) => {
  const portalRoot = document.getElementById("inner-portal-root");
  return (
    portalRoot && createPortal(
      <DraggableFrame>
        {children}
      </DraggableFrame>,
      portalRoot,
    ))
}