import { JSX } from "react";
import { useAppSelector } from "../../app/hooks";
import { groupCards } from "../../app/utils";
import { selectPlayerId } from "../auth/authSlice";
import { Card } from "../card/Card";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { Deck, Discard } from "../cardPiles/CardPile";
import {
  CardInstance,
  selectActivePlayer,
  selectHand,
  selectSelectedCards,
} from "../game/gameSlice";
import styles from "./Player.module.css";


export const Hand = ({ hand }: { hand: CardInstance[] }): JSX.Element => {
  const selectedCards = useAppSelector(selectSelectedCards);
  const expandedGroups = groupCards(hand, selectedCards);

  const cards = expandedGroups.map(cards => {
    const topCard = cards.at(-1)!;
    return (
      <Card
        cardId={topCard.cardId}
        cardInstanceId={topCard.instanceId}
        key={topCard.instanceId}
        isCompact={false}
        zone="Hand"
        count={cards.length}
      />
    );
  });

  return <div className={styles.hand}>{cards}</div>;
};

export const Player = (): JSX.Element => {
  const hand = useAppSelector(selectHand);
  const myName = useAppSelector(selectPlayerId);
  const activePlayer = useAppSelector(selectActivePlayer);
  const isActive = activePlayer === myName;

  const { boxRef, cardWidthStyle } = useDynamicCardWidth(1.75);
  const { boxRef: deckRef, cardWidthStyle: deckWidthStyle } = useDynamicCardWidth(3.5);

  return (
    <div ref={boxRef} style={cardWidthStyle}
      className={styles.hud}
    >
      <Hand hand={hand} />
      <div ref={deckRef} style={deckWidthStyle} className={styles.deckDiscard}>
        <div className={styles.discard}>
          <Discard />
        </div>
        <div className={styles.deck}>
          <Deck />
        </div>
      </div>
    </div >
  );
};
