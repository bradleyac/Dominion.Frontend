import { JSX } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { Card } from "../card/Card";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { PlayerEffectChoice, selectActiveChoice, selectSelectedOptions, toggleOption } from "../game/gameSlice";
import styles from "./Effect.module.css";

export const Effect = (): JSX.Element => {
  const choice = useAppSelector(selectActiveChoice);
  return (
    <>
      {choice && choice.$type === "effect" && (
        <EffectImpl choice={choice as PlayerEffectChoice} />
      )}
    </>
  );
};

export const EffectImpl = ({
  choice,
}: {
  choice: PlayerEffectChoice;
}): JSX.Element => {
  const { boxRef, cardWidthStyle } = useDynamicCardWidth(1.7);
  const dispatch = useAppDispatch();
  const selectedOptions = useAppSelector(selectSelectedOptions);

  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.effect}>
      <Card cardId={choice.cardId} selectable={false} isCompact={false} zone={"Play"} />
      <div className={styles.options}>
        {choice.options.map((option) => (
          <button
            className={`${styles.option} ${selectedOptions.includes(option.index) ? styles.selected : selectedOptions.length < choice.maxCount && styles.selectable} `}
            key={option.index}
            onClick={() => dispatch(toggleOption(option.index))}
            disabled={!selectedOptions.includes(option.index) && selectedOptions.length >= choice.maxCount}
          >
            {option.prompt}
          </button>
        ))}
      </div>
    </div>
  );
};
