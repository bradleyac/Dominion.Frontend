import GameOptions from "../../app/gameOptions"
import { useAppDispatch, useAppSelector } from "../../app/hooks"
import { NameCardImpl } from "../choice/NameCard"
import { clearSelectedCards, selectSelectedCards } from "../game/gameSlice"
import { useModal } from "../modal/ModalContext"
import styles from "./NewGameConfiguration.module.css"

export const NewGameConfiguration = ({ createGame }: { createGame: (opts: GameOptions) => void }) => {
  const { setOpen } = useModal();
  const selectedCards = useAppSelector(selectSelectedCards);
  const dispatch = useAppDispatch();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);
    const usePlatAndCols = formData.get('usePlatAndCols');

    createGame({ usePlatinumAndColonies: usePlatAndCols !== null, guaranteedCards: selectedCards as number[] });
    setOpen(false);
  }

  function cancel() {
    dispatch(clearSelectedCards());
    setOpen(false);
  }

  return <div className={styles.container} onClick={e => e.stopPropagation()}>
    <h1>Create Game</h1>
    <form onSubmit={handleSubmit}>
      <div className={styles.selectCards}>
        <h2>Cards to Include</h2>
        <NameCardImpl includeDefaults={false} />
      </div>
      <label>
        <input type="checkbox" name="usePlatAndCols" />
        Use Platinum and Colonies
      </label>
      <div className={styles.buttons}>
        <input type="button" title="Cancel" value="Cancel" onClick={cancel} />
        <input type="submit" title="Create Game" value="Create Game" />
      </div>
    </form>
  </div>
}