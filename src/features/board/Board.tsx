import { JSX } from "react";
import { useAppSelector } from "../../app/hooks";
import { gridAreaMap } from "../card/cards";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { SupplyPile } from "../cardPiles/SupplyPile";
import { selectKingdomCards } from "../game/gameSlice";
import styles from "./Board.module.css";

export const Board = (): JSX.Element => {
  const kingdomCards = useAppSelector(selectKingdomCards)!;
  const defaults = kingdomCards.filter(kc => gridAreaMap[kc.cardId] !== undefined);
  const nonDefaults = kingdomCards.filter(kc => gridAreaMap[kc.cardId] === undefined);
  const defaultPiles = (<>{defaults.map((cardPile) => (
    <SupplyPile
      cardPile={cardPile}
      key={cardPile.cardId}
      gridArea={gridAreaMap[cardPile.cardId]}
    />
  ))}
  </>);

  const nonDefaultPiles = (<>{nonDefaults.map((cardPile, i) => (
    <SupplyPile
      cardPile={cardPile}
      key={cardPile.cardId}
      gridArea={`pile${i + 1}`}
    />
  ))}
  </>);

  const { boxRef: defaultsBoxRef, cardWidthStyle: defaultsCardWidthStyle } = useDynamicCardWidth(5);
  const { boxRef: nonDefaultsBoxRef, cardWidthStyle: nonDefaultsCardWidthStyle } = useDynamicCardWidth(2.2);

  return (
    <div className={styles.container}>
      <div className={styles.board}>
        <div ref={defaultsBoxRef} className={styles.defaults} style={defaultsCardWidthStyle}>
          {defaultPiles}
        </div>
        <div ref={nonDefaultsBoxRef} className={styles.nonDefaults} style={nonDefaultsCardWidthStyle}>
          {nonDefaultPiles}
        </div>
      </div>
    </div>
  );
};
