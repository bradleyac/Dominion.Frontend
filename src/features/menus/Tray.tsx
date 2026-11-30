import { useContext } from "react";
import { IconButton } from "../modal/Modal";

import { useAppDispatch } from "../../app/hooks";
import { SignalrContext } from "../../app/signalrContext";
import { GameContext } from "../game/gameContext";
import { GameInfoButton } from "../gameInfo/GameInfo";
import { HistoryButton } from "../history/History";
import { KingdomButton } from "../kingdom/Kingdom";
import { setTrayOpen } from "./menusSlice";
import styles from "./Tray.module.css";
import { TrayButton } from "./TrayButton";

export const Tray = ({ leaveGame }: { leaveGame: () => Promise<void> }) => {
  const signalrConnector = useContext(SignalrContext);
  const { gameId } = useContext(GameContext);
  const dispatch = useAppDispatch();
  return (
    <div className={styles.tray}>
      <TrayButton />
      <div className={styles.buttons}>
        <IconButton icon="Leave" title="Leave Game" onClick={() => { dispatch(setTrayOpen(false)); leaveGame(); }} lit={false} />
        <KingdomButton />
        <GameInfoButton />
        <HistoryButton />
        <IconButton icon="Undo" title="Undo" onClick={() => signalrConnector?.undo(gameId)} lit={false} />
      </div>
    </div>
  )
}