import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectTrayOpen, setTrayOpen } from "./menusSlice";
import styles from "./TrayButton.module.css";

export const TrayButton = () => {
  const dispatch = useAppDispatch();
  const trayOpen = useAppSelector(selectTrayOpen);
  return (
    <button className={`${styles.trayButton} ${trayOpen && styles.open}`} title="Toggle Tray" onClick={() => dispatch(setTrayOpen(!trayOpen))}><span>^</span>
    </button>
  );
}