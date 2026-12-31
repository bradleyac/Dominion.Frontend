import { JSX, PropsWithChildren, useContext, useEffect } from "react";
import { useAppSelector } from "../../app/hooks";
import { SignalrContext } from "../../app/signalrContext";
import { useDynamicCardWidth } from "../card/useDynamicCardWidth";
import { GameContext } from "../game/gameContext";
import {
  PlayerReactChoice,
  PlayerSelectChoice,
  selectActiveChoice,
  selectActivePlayer,
  selectArrangedCards,
  selectCategorizations,
  selectChoiceSatisfied,
  selectCurrentPlayer,
  selectMyPlayerId,
  selectSelectedCards,
  selectSelectedOptions,
} from "../game/gameSlice";
import styles from "./Choice.module.css";

export const Choice = ({ children }: PropsWithChildren): JSX.Element => {
  const { gameId } = useContext(GameContext);
  const signalrConnector = useContext(SignalrContext);
  const filterSatisfied = useAppSelector(selectChoiceSatisfied);
  const selectedCards = useAppSelector(selectSelectedCards);
  const selectedOptions = useAppSelector(selectSelectedOptions);
  const categorizedCards = useAppSelector(selectCategorizations);
  const arrangedCards = useAppSelector(selectArrangedCards);
  const activeChoice = useAppSelector(selectActiveChoice);
  const activePlayer = useAppSelector(selectActivePlayer);
  const currentPlayer = useAppSelector(selectCurrentPlayer);
  const playerId = useAppSelector(selectMyPlayerId);

  // TODO: This isn't great as an effect. It works, but it has a slight delay before it submits.
  useEffect(() => {
    if (activeChoice?.$type === "select") {
      const selectChoice = activeChoice as PlayerSelectChoice;
      if (selectChoice.filter.maxCount === 1 && filterSatisfied) {
        signalrConnector?.chooseCards(
          gameId,
          activeChoice.id,
          selectedCards,
        )
      }
    }
    else if (activeChoice?.$type === "react") {
      if (filterSatisfied) {
        signalrConnector?.chooseOptions(
          gameId,
          activeChoice.id,
          [(activeChoice as PlayerReactChoice).effectReferences.findIndex(er => selectedCards.includes(er.cardInstance.instanceId))],
        )
      }
    }
  }, [activeChoice, filterSatisfied, gameId, selectedCards])

  const { boxRef, cardWidthStyle } = useDynamicCardWidth(1.2);

  if (!activeChoice) {
    if (playerId === currentPlayer && activePlayer !== currentPlayer) {
      return (
        <div className={styles.choice}>
          <div className={styles.prompt}>Waiting for {activePlayer ?? "joiners"}</div>
        </div>
      );
    } else {
      return <></>;
    }
  }


  return (
    <div ref={boxRef} style={cardWidthStyle} className={styles.choice}>
      <div>{activeChoice.prompt}</div>
      {children}
      <div className={styles.actions}>
        {activeChoice.$type === "select" && (
          <button
            disabled={!filterSatisfied}
            onClick={() =>
              signalrConnector?.chooseCards(
                gameId,
                activeChoice.id,
                selectedCards,
              )
            }
          >
            Submit {selectedCards.length} Card
            {selectedCards.length === 1 ? "" : "s"}
          </button>
        )}
        {activeChoice.$type === "categorize" && (
          <button
            disabled={!filterSatisfied}
            onClick={() =>
              signalrConnector?.categorizeCards(
                gameId,
                activeChoice.id,
                categorizedCards,
              )
            }
          >
            Submit
          </button>
        )}
        {activeChoice.$type === "arrange" && (
          <button
            disabled={!filterSatisfied}
            onClick={() =>
              signalrConnector?.arrangeCards(
                gameId,
                activeChoice.id,
                arrangedCards,
              )
            }
          >
            Submit
          </button>
        )}
        {activeChoice.$type === "react" && (
          <button
            disabled={!filterSatisfied}
            onClick={() =>
              signalrConnector?.chooseOptions(
                gameId,
                activeChoice.id,
                [(activeChoice as PlayerReactChoice).effectReferences.findIndex(er => selectedCards.includes(er.cardInstance.instanceId))]
              )
            }
          >
            Submit
          </button>
        )}
        {activeChoice.$type === "effect" && (
          <button
            disabled={!filterSatisfied}
            onClick={() =>
              signalrConnector?.chooseOptions(
                gameId,
                activeChoice.id,
                selectedOptions,
              )
            }
          >
            Submit
          </button>
        )}
        {activeChoice.$type === "cardname" && (
          <button
            disabled={!filterSatisfied}
            onClick={() =>
              signalrConnector?.chooseCards(
                gameId,
                activeChoice.id,
                selectedCards,
              )
            }
          >
            Submit
          </button>
        )}
        {!activeChoice.isForced && (
          <button
            onClick={() =>
              signalrConnector?.declineChoice(gameId, activeChoice.id)
            }
          >
            Decline
          </button>
        )}
      </div>
    </div>
  );
};
