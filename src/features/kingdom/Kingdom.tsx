import { useAppSelector } from "../../app/hooks";
import { Card } from "../card/Card";
import {
  selectNonDefaultKingdomCardIds,
} from "../game/gameSlice";

import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { ModalButton } from "../modal/Modal";
import styles from "./Kingdom.module.css";

export const KingdomButton = () => (<ModalButton icon="Kingdom" title="View Kingdom Cards">
  <Kingdom />
</ModalButton>);

export const Kingdom = () => {
  const kingdomCards = useAppSelector(selectNonDefaultKingdomCardIds);
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(4);

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.kingdom}>
      <h1>Kingdom Cards</h1>
      <div className={styles.cards} onClick={e => e.stopPropagation()}>
        {kingdomCards.map((cardId, i) => (
          <div key={cardId} style={{ width: "100%", height: "100%", gridArea: `pile${i + 1}` }}>
            <Card
              selectable={false}
              cardId={cardId}
              zone={"Supply"}
              isCompact={false}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

