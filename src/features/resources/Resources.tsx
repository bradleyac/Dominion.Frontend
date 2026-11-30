import { PropsWithChildren, useContext } from "react";
import { useAppSelector } from "../../app/hooks";
import { SignalrContext } from "../../app/signalrContext";
import { GameContext } from "../game/gameContext";
import { selectActivePlayer, selectCurrentPlayer, selectCurrentPlayerResources, selectMyPlayerId, selectPhase } from "../game/gameSlice";
import { Icon, IconType } from "../modal/Modal";

import { ReactiveCount } from "../reactiveCount/ReactiveCount";
import styles from "./Resources.module.css";

export const Resources = () => {
  const phase = useAppSelector(selectPhase);
  const activePlayerId = useAppSelector(selectActivePlayer);
  const currentPlayerId = useAppSelector(selectCurrentPlayer);
  const playerId = useAppSelector(selectMyPlayerId);
  const isCurrentPlayer = currentPlayerId === playerId;
  const signalrConnector = useContext(SignalrContext);
  const { coffers, villagers, coins, actions, buys } = useAppSelector(selectCurrentPlayerResources);
  const { gameId } = useContext(GameContext);

  return (
    <div className={`${styles.container} ${isCurrentPlayer && styles.currentPlayer} ${playerId === activePlayerId && playerId === currentPlayerId && styles.activePlayer}`}>
      <TurnIndicator currentPlayerId={currentPlayerId} playerId={playerId} />
      <div className={styles.resources}>
        <PhaseGrouping title="Action Phase" active={phase === "Action"}>
          <ResourceIcon type="Actions" title="Actions" count={actions} />
          <ResourceIcon type="Villagers" title="Villagers" count={villagers} />
        </PhaseGrouping>
        <PhaseGrouping title="Buy Phase" active={phase === "Buy" || phase === "BuyOrPlay"}>
          <ResourceIcon type="Coins" title="Coins" count={coins} />
          <ResourceIcon type="Coffers" title="Coffers" count={coffers} />
          <ResourceIcon type="Buys" title="Buys" count={buys} />
        </PhaseGrouping>
      </div>
      {isCurrentPlayer && <button className={styles.endTurnButton} onClick={() => signalrConnector?.endTurn(gameId)}>End Turn</button>}
    </div>
  )
};

const ResourceIcon = ({ type, title, count }: { type: IconType, title?: string, count: number }) => {
  return (
    <div className={styles.resource}>
      <Icon icon={type} title={title ?? ""} />
      <div className={styles.contraster}>
        <ReactiveCount count={count} />
      </div>
    </div>
  )
}

const PhaseGrouping = ({ active, title, children }: PropsWithChildren<{ active: boolean, title: string }>) => {
  return (
    <div className={`${styles.phaseGroup} ${active && styles.activePhase}`}>
      <span>{title}</span>
      <div className={styles.iconGroup}>
        {children}
      </div>
    </div>
  )
}

const TurnIndicator = ({ currentPlayerId, playerId }: { currentPlayerId: string, playerId: string }) => {
  return (
    <span className={styles.turnIndicator}>{currentPlayerId === playerId ? "Your turn" : "Opponent's turn"}</span>
  )
}