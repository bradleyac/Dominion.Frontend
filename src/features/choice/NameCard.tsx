import { JSX, useEffect, useRef, useState } from "react";
import { useAppSelector } from "../../app/hooks";
import { Card } from "../card/Card";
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

export const NameCardImpl = (): JSX.Element => {
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(5);
  const cards = useAppSelector(state => selectCards(state.cards));
  const selected = useAppSelector(selectSelectedCards);
  const [filter, setFilter] = useState("");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [filtered, setFiltered] = useState(cards);

  useEffect(() => {
    console.log(filter);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    let canceled = false;
    timeoutRef.current = setTimeout(() => {
      if (!canceled) {
        setFiltered(cards.filter(c => c.name.toLowerCase().includes(filter.toLowerCase())));
        timeoutRef.current = null;
      }
    }, 300)
    return () => { canceled = true };
  }, [filter]);

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.effect}>
      <input type="text" value={filter} onChange={e => setFilter(e.target.value)} />
      <div className={styles.filteredCards}>
        {filtered.map((card, i) => (
          <Card key={i} cardId={card?.id} zone="TempSelect" isCompact={true} />
        ))}
      </div>
      {selected.length === 1 && (
        <Card key={selected[0]} cardId={selected[0] as number} zone="TempSelect" isCompact={false} />
      )}
    </div>
  );
};
