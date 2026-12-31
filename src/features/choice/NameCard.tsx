import { JSX, useEffect, useMemo, useRef, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { Card } from "../card/Card";
import { gridAreaMap } from "../card/cards";
import { selectCards } from "../card/cardsSlice";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { selectActiveChoice, selectSelectedCards } from "../game/gameSlice";
import styles from "./NameCard.module.css";

export const NameCard = (): JSX.Element => {
  const choice = useAppSelector(selectActiveChoice);
  return (
    <>
      {choice && choice.$type === "cardname" && (
        <NameCardImpl />
      )}
    </>
  );
};

export const NameCardImpl = ({ includeDefaults = true }: { includeDefaults?: boolean }): JSX.Element => {
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(2.5);
  const cards = useAppSelector(state => selectCards(state.cards));
  const sortedCards = useMemo(() => cards.filter(c => includeDefaults ? true : gridAreaMap[c.id] === undefined).sort((a, b) => a.name.localeCompare(b.name)), [includeDefaults]);
  const selected = useAppSelector(selectSelectedCards);
  const [filter, setFilter] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [filtered, setFiltered] = useState(sortedCards);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    let canceled = false;
    timeoutRef.current = setTimeout(() => {
      if (!canceled) {
        setFiltered(sortedCards.filter(c => c.name.toLowerCase().includes(filter.toLowerCase())));
        timeoutRef.current = null;
      }
    }, 300)
    return () => { canceled = true };
  }, [filter]);

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.effect}>
      <input type="text" value={filter} onChange={e => setFilter(e.target.value)} />
      <div className={styles.filteredCards}>
        {filtered.map((card, index) => (
          <Card key={index} cardId={card?.id} zone="TempSelect" isCompact={true} />
        ))}
      </div>
      <div className={styles.selectedCards}>
        {selected.map((cardId, index) =>
          <Card key={index} cardId={cardId as number} zone="TempSelect" isCompact={false} />
        )}
      </div>
    </div>
  );
};
