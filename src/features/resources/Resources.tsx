import { JSX, PropsWithChildren, useContext, useEffect, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { SignalrContext } from "../../app/signalrContext";
import { GameContext } from "../game/gameContext";
import { Phase, selectCurrentPlayer, selectMyPlayerId, selectPhase, selectResources } from "../game/gameSlice";
import { Icon, IconButton, IconType } from "../modal/Modal";

import { ReactiveCount } from "../reactiveCount/ReactiveCount";
import styles from "./Resources.module.css";

const phases = {
  "Action": 0,
  "BuyOrPlay": 1,
  "Buy": 2,
  "Cleanup": 3,
} as Record<Phase, number>

const reversePhases = [
  "Action",
  "BuyOrPlay",
  "Buy",
  "Cleanup"
] as Phase[]

const animationDuration = 200;

export const Resources = () => {
  const phase = useAppSelector(selectPhase);
  const [litPhase, setLitPhase] = useState(phase);
  const currentPlayerId = useAppSelector(selectCurrentPlayer);
  const [lastPhase, setLastPhase] = useState(phase);
  const [lastCurrentPlayer, setLastCurrentPlayer] = useState(currentPlayerId);
  const playerId = useAppSelector(selectMyPlayerId);
  const isCurrentPlayer = currentPlayerId === playerId;
  const signalrConnector = useContext(SignalrContext);
  const { coffers, villagers, coins, actions, buys } = useAppSelector(selectResources);
  const { gameId } = useContext(GameContext);
  const autoLight = phase === lastPhase && currentPlayerId === lastCurrentPlayer;

  const animatePhase = (phase: Phase) => {
    setLitPhase(phase);
  }

  useEffect(() => {
    if (currentPlayerId === lastCurrentPlayer) {
      const oldPhaseIndex = phases[lastPhase]
      const newPhaseIndex = phases[phase];
      const skippedPhases = reversePhases.slice(oldPhaseIndex + 1, newPhaseIndex + 1);
      const animations = [...skippedPhases.map((phase, i) => () => setTimeout(() => animatePhase(phase), i * animationDuration)), () => setTimeout(() => setLastPhase(phase), skippedPhases.length * animationDuration)];
      for (const animation of animations) {
        animation();
      }
    }
    else {
      const oldPhaseIndex = phases[lastPhase]
      const newPhaseIndex = phases[phase];
      const skippedPhases = [...reversePhases.slice(oldPhaseIndex + 1), ...reversePhases.slice(0, newPhaseIndex + 1)];
      console.log(skippedPhases);
      const animations = [...skippedPhases.map((phase, i) => () => setTimeout(() => animatePhase(phase), i * animationDuration)), () => setTimeout(() => { setLastPhase(phase); setLastCurrentPlayer(currentPlayerId); }, skippedPhases.length * animationDuration)];
      for (const animation of animations) {
        animation();
      }
    }
  }, [autoLight])

  return (
    <div className={`${styles.container} ${isCurrentPlayer && styles.active}`}>
      <TurnIndicator activePlayerId={currentPlayerId} playerId={playerId} />
      <div className={styles.resources}>
        <PhaseGrouping active={phase === "Action"}>
          <span>Action</span>
          <SingleResourceIcon type="Actions" title="Actions" count={actions} />
          <SingleResourceIcon type="Villagers" title="Villagers" count={villagers} />
        </PhaseGrouping>
        <PhaseGrouping active={phase === "Buy" || phase === "BuyOrPlay"}>
          <span>Buy</span>
          <SingleResourceIcon type="Coins" title="Coins" count={coins} />
          <SingleResourceIcon type="Coffers" title="Coffers" count={coffers} />
          <SingleResourceIcon type="Buys" title="Buys" count={buys} />
        </PhaseGrouping>
        {/* <ResourceIcon type="Actions" lit={autoLight ? phase === "Action" : litPhase === "Action"} title="End Action Phase" disabled={!isCurrentPlayer || phase !== "Action"} counts={[actions, villagers]} onClick={() => signalrConnector?.endActionPhase(gameId)} />
      <ResourceIcon type="Coins" lit={autoLight ? phase === "BuyOrPlay" : litPhase === "BuyOrPlay"} title="Play All Treasures" disabled={!isCurrentPlayer || !["Action", "BuyOrPlay"].includes(phase)} counts={[coins, coffers]} onClick={() => signalrConnector?.playAllTreasures(gameId)} />
      <ResourceIcon type="Buys" lit={autoLight ? phase === "Buy" : litPhase === "Buy"} disabled={true} counts={[buys]} />
      <ResourceIcon type="Cleanup" lit={autoLight ? phase === "Cleanup" : litPhase === "Cleanup"} title="End Turn" disabled={!isCurrentPlayer} counts={[]} onClick={() => signalrConnector?.endTurn(gameId)} /> */}
      </div>
    </div>
  )
};

const ResourceIcon = ({ type, lit, title, disabled = false, counts = [], onClick = () => { } }: { type: IconType, lit: boolean, title?: string, disabled?: boolean, counts?: number[], onClick?: () => void }): JSX.Element => {
  return (
    <div className={styles.resource}>
      <div className={styles.resourceCounts}>
        {counts.map((count, index) => (
          <ReactiveCount key={index} count={count} />
        ))}
      </div>
      <IconButton icon={type} lit={lit} title={title ?? ""} onClick={onClick} disabled={disabled} />
    </div>
  );
}

const SingleResourceIcon = ({ type, title, count }: { type: IconType, title?: string, count: number }) => {
  return (
    <div className={styles.resource}>
      <Icon icon={type} title={title ?? ""} />
      <ReactiveCount count={count} />
    </div>
  )
}

const PhaseGrouping = ({ active, children }: PropsWithChildren<{ active: boolean }>) => {
  return (
    <div className={`${styles.iconGroup} ${active && styles.active}`}>
      {children}
    </div>
  )
}

const TurnIndicator = ({ activePlayerId, playerId }: { activePlayerId: string, playerId: string }) => {
  return (
    <span>{activePlayerId === playerId ? "Your turn" : `${activePlayerId}'s turn`}</span>
  )
}