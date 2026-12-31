import { JSX, useContext } from "react";
import { useDrag } from "react-dnd";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { SignalrContext } from "../../app/signalrContext";
import { ItemTypes } from "../dnd/types";
import { GameContext } from "../game/gameContext";
import {
  CardInstance,
  selectCardClickAction,
  selectCostReduction,
  toggleCard,
} from "../game/gameSlice";
import { ReactiveCount } from "../reactiveCount/ReactiveCount";
import styles from "./Card.module.css";
import { ActionType, CardZone } from "./cards";
import { selectCardById } from "./cardsSlice";

export const Card = ({
  cardId,
  cardInstanceId,
  isCompact,
  zone,
  count,
  selectable = true,
}: {
  cardId: number;
  cardInstanceId?: string;
  isCompact: boolean;
  zone: CardZone;
  count?: number;
  selectable?: boolean;
}): JSX.Element => {
  const dispatch = useAppDispatch();
  const signalrConnector = useContext(SignalrContext);
  const { gameId } = useContext(GameContext);
  const cardData = useAppSelector((state) =>
    selectCardById(state.cards, cardId),
  );
  const costReduction = useAppSelector(state => selectCostReduction(state, cardData));
  const clickAction = useAppSelector((state) =>
    selectCardClickAction(state, cardData, zone, cardInstanceId),
  );
  const highlightClass = selectable ? getHighlightClass(clickAction) : "";
  const effectiveCost = Math.max(0, cardData.cost - costReduction);

  function onClick(e: any) {
    e.stopPropagation();
    if (!selectable) {
      return;
    }

    switch (clickAction) {
      case "select":
      case "deselect":
        dispatch(toggleCard(cardInstanceId ?? cardId));
        return;
      case "buy":
        signalrConnector?.buyCard(gameId, cardId);
        return;
      case "play":
        if (cardInstanceId) {
          signalrConnector?.playCard(gameId, cardInstanceId);
        }
        return;
      case "playThenBuy":
        signalrConnector?.playAllTreasuresAndBuy(gameId, cardId);
        return;
      case "none":
      default:
        return;
    }
  }

  const compactClass = isCompact ? styles.compact : "";

  return (
    <div className={`${styles.cardFrame}`}>
      <div
        className={`${styles.card} ${styles.cardFront} ${highlightClass} ${compactClass}`}
        style={{ backgroundImage: `url(${cardData.imgSrc})` }}
        onClick={onClick}
      >
        <div className={`${styles.cost} ${effectiveCost < cardData.cost ? styles.cheap : (effectiveCost > cardData.cost && styles.expensive)}`}><ReactiveCount count={effectiveCost} /></div>
        {isCompact && (
          <div className={styles.cardBottom} style={{ backgroundImage: `url(${cardData.imgSrc})` }} />
        )}
        {count !== undefined && (zone === "Supply" || zone === "Deck" || count > 1) && (
          <div className={styles.remaining}><ReactiveCount count={count} /></div>
        )}
      </div>
    </div>
  );
};

export const DraggableCard = ({
  cardInstance,
  zone,
  isCompact = false,
}: {
  cardInstance: CardInstance;
  zone: CardZone;
  isCompact?: boolean;
}): JSX.Element | null => {
  const [, drag] = useDrag(() => ({
    type: ItemTypes.CARD,
    item: () => ({ cardInstanceId: cardInstance.instanceId }),
  }));

  return drag(
    <div>
      <Card
        cardId={cardInstance.cardId}
        cardInstanceId={cardInstance.instanceId}
        isCompact={isCompact}
        zone={zone}
      />
    </div>,
  );
};

function getHighlightClass(clickAction: ActionType) {
  switch (clickAction) {
    case "buy":
      return styles.highlightedBuy;
    case "play":
      return styles.highlightedPlay;
    case "playThenBuy":
      return styles.highlightedPlayThenBuy;
    case "select":
      return styles.highlightedSelect;
    case "deselect":
      return styles.highlightedSelected;
    case "none":
      return styles.dimmed;
  }
}
