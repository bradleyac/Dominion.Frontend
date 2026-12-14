import { JSX, useContext, useEffect } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { TouchBackend } from "react-dnd-touch-backend";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { SignalrContext } from "../../app/signalrContext";
import { Board } from "../board/Board";
import { GameContext } from "./gameContext";
import { selectActive, selectActiveChoice, selectGameId, selectGameResult, updateState } from "./gameSlice";

import { isTouchDevice } from "../../app/utils";
import { Arrange } from "../choice/Arrange";
import { Categorize } from "../choice/Categorize";
import { Choice } from "../choice/Choice";
import { Effect } from "../choice/Effect";
import { NameCard } from "../choice/NameCard";
import { React } from "../choice/React";
import { GameControls } from "../gameControls/GameControls";
import { selectTrayOpen, setTrayOpen } from "../menus/menusSlice";
import { Tray } from "../menus/Tray";
import { TrayButton } from "../menus/TrayButton";
import { PersistentModal } from "../modal/Modal";
import { PlayArea } from "../playArea/PlayArea";
import { Player } from "../player/Player";
import { Resources } from "../resources/Resources";
import { Result } from "../result/Result";
import { PrivateReveal, Reveal, Trash } from "../reveal/Reveal";
import styles from "./Game.module.css";

export const Game = ({
  gameId,
  leaveGame,
  nextGame,
  hasNextGame,
}: {
  gameId: string;
  leaveGame: () => Promise<void>;
  nextGame: () => void;
  hasNextGame: boolean;
}): JSX.Element => {
  const dispatch = useAppDispatch();
  const connector = useContext(SignalrContext);
  const loadedGameId = useAppSelector(selectGameId);
  const gameResult = useAppSelector(selectGameResult);
  const activeChoice = useAppSelector(selectActiveChoice);
  const active = useAppSelector(selectActive);

  const trayOpen = useAppSelector(selectTrayOpen);
  // const activePlayerId = useAppSelector(selectActivePlayer);
  // const currentPlayerId = useAppSelector(selectCurrentPlayer);

  /// Don't really want this most of the time, TBH.
  // useEffect(() => {
  //   const root = document.getElementById("root");
  //   if (root && root.requestFullscreen) {
  //     root?.requestFullscreen().catch(console.log);
  //   }
  // }, [gameId])

  useEffect(() => {
    connector?.retrieveGameState(gameId).then((state) => {
      if (state) {
        dispatch(updateState(state));
      }
    });
  }, [gameId]);

  if (!loadedGameId) {
    return <Loading />;
  }

  const backendForDnd = isTouchDevice() ? TouchBackend : HTML5Backend;

  return (
    <div className={`${styles.game} ${active && styles.gameActive}`}
      onClick={() => trayOpen && dispatch(setTrayOpen(false))}>
      <DndProvider backend={backendForDnd}>
        <GameContext value={{ gameId }}>

          <div className={styles.board}>
            <Board />
          </div>

          <div className={styles.misc}>
            <div className={styles.trayArea}>
              <TrayButton />
              {trayOpen &&
                <div className={styles.tray} onClick={e => e.stopPropagation()}>
                  <Tray leaveGame={leaveGame} />
                </div>}
            </div>
            <Resources />
          </div>

          <div className={styles.playArea}>
            <PlayArea />
          </div>

          <div className={styles.player}>
            <Player />
          </div>

          {activeChoice && <PersistentModal key={activeChoice.id}>
            <div className={styles.choices}>
              <Choice>
                <div className={styles.choicesOverlapped}>
                  <Reveal />
                  <PrivateReveal />
                  <Trash />
                  <Arrange />
                  <Categorize />
                  <React />
                  <Effect />
                  <NameCard />
                </div>
              </Choice>
            </div>
          </PersistentModal>}

          <div className={styles.gameControls}>
            {hasNextGame && <GameControls hasNextGame={hasNextGame} nextGame={nextGame} />}
          </div>

          {
            gameResult && (
              <div className={styles.overlay}>
                <div className={styles.result}>
                  <Result result={gameResult} />
                  <button onClick={leaveGame}>Leave Game</button>
                </div>
              </div>
            )
          }
        </GameContext>
      </DndProvider>
    </div>
  );
};

const Loading = () => {
  return (
    <div className={styles.loading}>
      <p>Loading Game...</p>
    </div>
  );
};
