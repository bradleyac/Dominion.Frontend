import { JSX } from "react";
import { useAppSelector } from "../../app/hooks";
import { groupCards } from "../../app/utils";
import { Card } from "../card/Card";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import {
  PlayerSelectChoice,
  selectActiveChoice,
  selectPrivateReveal,
  selectReveal,
  selectSelectedCards,
  selectTrash,
} from "../game/gameSlice";
import styles from "./Reveal.module.css";

export const Reveal = (): JSX.Element => {
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(2);

  const reveal = useAppSelector(selectReveal);
  const selectedCards = useAppSelector(selectSelectedCards);
  const choice = useAppSelector(selectActiveChoice);
  const show =
    choice?.$type === "select" &&
    (choice as PlayerSelectChoice).filter.from === "Reveal";
  if (!show) {
    return <></>;
  }

  const groupedCards = groupCards(reveal, selectedCards);
  const mappedCards = groupedCards.map(cards => {
    console.log(cards);
    const topCard = cards[0];
    return (
      <Card
        cardId={topCard.cardId}
        cardInstanceId={topCard.instanceId}
        key={topCard.instanceId}
        isCompact={false}
        zone="Reveal"
        count={cards.length}
      />
    );
  });

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.reveal}>
      <div className={styles.title}>Revealed Cards</div>
      <div className={styles.revealedCards}>{mappedCards}</div>
    </div>
  );
};

export const PrivateReveal = (): JSX.Element => {
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(2);

  const privateReveal = useAppSelector(selectPrivateReveal);
  const selectedCards = useAppSelector(selectSelectedCards);
  const choice = useAppSelector(selectActiveChoice);
  const show =
    choice?.$type === "select" &&
    (choice as PlayerSelectChoice).filter.from === "PrivateReveal";
  if (!show) {
    return <></>;
  }

  const groupedCards = groupCards(privateReveal, selectedCards);
  const mappedCards = groupedCards.map(cards => {
    console.log(cards);
    const topCard = cards[0];
    return (
      <Card
        cardId={topCard.cardId}
        cardInstanceId={topCard.instanceId}
        key={topCard.instanceId}
        isCompact={false}
        zone="PrivateReveal"
        count={cards.length}
      />
    );
  });

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.reveal}>
      <div className={styles.title}>Privately Revealed Cards</div>
      <div className={styles.revealedCards}>{mappedCards}</div>
    </div>
  );
};

export const Trash = (): JSX.Element => {
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(2);

  const trash = useAppSelector(selectTrash);
  const selectedCards = useAppSelector(selectSelectedCards);
  const choice = useAppSelector(selectActiveChoice);
  const show =
    choice?.$type === "select" &&
    (choice as PlayerSelectChoice).filter.from === "Trash";
  if (!show) {
    return <></>;
  }

  const groupedCards = groupCards(trash, selectedCards);
  const mappedCards = groupedCards.map(cards => {
    console.log(cards);
    const topCard = cards[0];
    return (
      <Card
        cardId={topCard.cardId}
        cardInstanceId={topCard.instanceId}
        key={topCard.instanceId}
        isCompact={false}
        zone="Trash"
        count={cards.length}
      />
    );
  });

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.reveal}>
      <div className={styles.title}>Trash</div>
      <div className={styles.revealedCards}>{mappedCards}</div>
    </div>
  );
};