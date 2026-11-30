import { JSX, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { groupAdjacentCards } from "../../app/utils";
import { Card } from "../card/Card";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { CardInstance, selectInPlay } from "../game/gameSlice";
import styles from "./PlayArea.module.css";

export const PlayArea = (): JSX.Element => {
  const inPlay = useAppSelector(selectInPlay);
  const [stacked, setStacked] = useState(true);

  const { boxRef, cardWidthStyle } = useDynamicCardWidth(2);

  const groupedCards = groupAdjacentCards(inPlay);

  const cards = groupedCards?.map((cards: CardInstance[]) => (
    <Card
      cardId={cards[0].cardId}
      cardInstanceId={cards[0].instanceId}
      key={cards[0].instanceId}
      isCompact={stacked}
      zone="Play"
      count={cards.length}
    />
  ));

  return (
    <div ref={boxRef} className={styles.playArea} style={cardWidthStyle} onClick={() => setStacked(stacked => !stacked)}>
      <div className={`${styles.inPlay} ${stacked && styles.stacked}`}>{cards}</div>
    </div>
  );
};
