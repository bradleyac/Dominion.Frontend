import { createSelector, type PayloadAction } from "@reduxjs/toolkit";
import { createAppSlice } from "../../app/createAppSlice";
import { CardData, CardFilter, CardType, CardZone } from "../card/cards";
import { getCardClickAction } from "../card/getCardClickAction";

export type ActiveGameState = {
  gameState: GameState;
  status: "idle" | "loading" | "failed";
  selectedCards: (number | string)[];
  selectedOptions: number[];
  categorizedCards: Record<string, string[]>;
  arrangedCards: CardInstance[];
};

export type GameState = {
  gameId: string;
  displayName: string;
  gameStarted: boolean;
  gameResult: GameResult | undefined;
  kingdomState: KingdomState;
  turnState: TurnState;
  log: LogState;
  me: FullPlayerState;
  opponents: PartialPlayerState[];
  playerIds: string[];
  costReductions: CostReduction[];
  buyRestrictions: number[];
  playThenBuyRestrictions: number[];
};

export type CostReduction = {
  cardTypes: CardType[];
  amount: number;
}

export type GameResult = {
  winners: string[];
  scores: Record<string, number>;
};

export type KingdomState = {
  supply: CardPileState[];
  trash: CardInstance[];
  reveal: CardInstance[];
};

export type Phase = "Action" | "BuyOrPlay" | "Buy" | "Cleanup";

export type TurnState = {
  currentTurnPlayerId: string;
  activePlayerId?: string;
  turn: number;
  phase: Phase;
};

export type LogState = {
  messages: string[];
};

export type CardPileState = {
  cardId: number;
  count: number;
};

export type PlayerChoice = {
  $type: "select" | "arrange" | "categorize" | "effect" | "react" | "cardname";
  id: string;
  prompt: string;
  isForced: boolean;
};

export type PlayerSelectChoice = PlayerChoice & {
  $type: "select";
  filter: CardFilter;
};

export type PlayerArrangeChoice = PlayerChoice & {
  $type: "arrange";
  zoneToArrange: CardZone;
};

export type PlayerCategorizeChoice = PlayerChoice & {
  $type: "categorize";
  zoneToCategorize: CardZone;
  categories: string[];
  defaultCategory: string;
};

export type PlayerEffectChoice = PlayerChoice & {
  $type: "effect";
  minCount: number;
  maxCount: number;
  cardId: number;
  options: CardEffectOption[]
}

export type CardNameChoice = PlayerChoice & {
  $type: "cardname";
}

export type CardEffectOption = {
  index: number;
  prompt: string;
}

export type PlayerReactChoice = PlayerChoice & {
  $type: "react";
  effectReferences: EffectReference[];
  triggeringEffectId: string;
  triggeringEffectOwnerId: string;
};

export type FullPlayerState = {
  playerId: string;
  hand: CardInstance[];
  playAllTreasuresValue: number;
  deckCount: number;
  discard: CardInstance[];
  play: CardInstance[];
  privateReveal: CardInstance[];
  resources: PlayerResources;
  activeChoice: PlayerChoice | undefined;
};

export type PartialPlayerState = {
  playerId: string;
  handCount: number;
  deckCount: number;
  discardCount: number;
  discardFaceUpCardId?: number;
  play: CardInstance[];
  resources: PlayerResources;
};

export type CardInstance = {
  instanceId: string;
  cardId: number;
  ownerId: string;
  location: CardZone;
};

export type EffectReference = {
  cardInstance: CardInstance;
  prompt: string;
};

export type PlayerResources = {
  actions: number;
  buys: number;
  coins: number;
  villagers: number;
  coffers: number;
  vps: number;
};

const initialState: ActiveGameState = {
  gameState: {
    gameId: "",
    displayName: "",
    gameStarted: false,
    gameResult: undefined,
    kingdomState: { supply: [], trash: [], reveal: [] },
    turnState: { currentTurnPlayerId: "", phase: "Action", turn: 0 },
    log: { messages: [] },
    me: {
      playerId: "",
      deckCount: 0,
      discard: [],
      hand: [],
      playAllTreasuresValue: 0,
      play: [],
      privateReveal: [],
      activeChoice: undefined,
      resources: {
        actions: 0,
        buys: 0,
        coffers: 0,
        coins: 0,
        villagers: 0,
        vps: 0,
      },
    },
    opponents: [],
    playerIds: [],
    costReductions: [],
    buyRestrictions: [],
    playThenBuyRestrictions: [],
  },
  status: "idle",
  selectedCards: [],
  selectedOptions: [],
  categorizedCards: {},
  arrangedCards: [],
};

export type CardCategorizations = Record<string, string>;

function groupByCategory(
  categorized: CardCategorizations,
): Record<string, string[]> {
  return Object.entries(categorized).reduce(
    (acc, [cardInstanceId, category]) => {
      if (!acc[category]) acc[category] = [];
      acc[category].push(cardInstanceId);
      return acc;
    },
    {} as Record<string, string[]>,
  );
}

export const gameSlice = createAppSlice({
  name: "game",
  initialState,
  reducers: (create) => ({
    toggleCard: create.reducer(
      (state, action: PayloadAction<number | string>) => {
        const card = action.payload;
        if (state.selectedCards.includes(card)) {
          state.selectedCards = state.selectedCards.filter((c) => c !== card);
        } else {
          state.selectedCards = [...state.selectedCards, card];
        }
      },
    ),
    clearSelectedCards: create.reducer(
      (state) => {
        state.selectedCards = [];
      }
    ),
    toggleOption: create.reducer(
      (state, action: PayloadAction<number>) => {
        const option = action.payload;
        if (state.selectedOptions.includes(option)) {
          state.selectedOptions = state.selectedOptions.filter((o) => o !== option);
        } else {
          state.selectedOptions = [...state.selectedOptions, option];
        }
      },
    ),
    cardCategorized: create.reducer(
      (state, action: PayloadAction<CardCategorizations>) => {
        state.categorizedCards = groupByCategory(action.payload);
      },
    ),
    cardsArranged: create.reducer(
      (state, action: PayloadAction<CardInstance[]>) => {
        state.arrangedCards = action.payload;
      },
    ),
    updateState: create.reducer((state, action: PayloadAction<GameState>) => {
      if (
        state.gameState.gameId !== "" &&
        action.payload.gameId !== state.gameState.gameId
      ) {
        return;
      }

      if (
        !action.payload.me.activeChoice ||
        state.gameState?.me.activeChoice?.id !==
        action.payload.me.activeChoice.id
      ) {
        state.selectedCards = [];
        state.selectedOptions = [];
        state.categorizedCards = {};
        state.arrangedCards = [];
      }
      state.gameState = action.payload;
    }),
    clearGame: create.reducer((_) => {
      return initialState;
    }),
    gameChanged: create.reducer((_, action: PayloadAction<string>) => {
      return { ...initialState, gameState: { ...initialState.gameState, gameId: action.payload } }
    })
  }),
  selectors: {
    selectGameId: (state) => state.gameState.gameId,
    selectGameDisplayName: state => state.gameState.displayName,
    selectKingdomCards: (state) => state.gameState.kingdomState.supply,
    selectPhase: (state) => state.gameState.turnState.phase,
    selectPlayerIds: state => state.gameState.playerIds,
    selectCurrentPlayer: (state) =>
      state.gameState!.turnState.currentTurnPlayerId,
    selectActivePlayer: (state) => state.gameState.turnState.activePlayerId,
    selectMyPlayerId: (state) => state.gameState.me.playerId,
    selectActive: (state) => state.gameState.me.playerId === state.gameState.turnState.activePlayerId,
    selectOpponents: (state) => state.gameState.opponents,
    selectStatus: (state) => state.status,
    selectTrash: (state) => state.gameState.kingdomState.trash,
    selectReveal: (state) => state.gameState.kingdomState.reveal,
    selectTurn: (state) => state.gameState.turnState.turn,
    selectMyName: (state) => state.gameState.me.playerId,
    selectHand: (state) => state.gameState.me.hand,
    selectDeckCount: (state) => state.gameState.me.deckCount,
    selectDiscardCount: (state) => state.gameState.me.discard.length,
    selectDiscardTopCard: (state) => state.gameState.me.discard.at(-1)?.cardId,
    selectInPlay: (state) => state.gameState.me.play,
    selectPrivateReveal: (state) => state.gameState.me.privateReveal,
    selectResources: (state) => state.gameState.me.resources,
    selectCurrentPlayerResources: (state) => [state.gameState.me, ...state.gameState.opponents]
      .find(player => player.playerId === state.gameState.turnState.currentTurnPlayerId)!.resources,
    selectHandValue: state => state.gameState.me.playAllTreasuresValue,
    selectLog: (state) => state.gameState.log.messages,
    selectCardClickAction: (
      state: ActiveGameState,
      card: CardData,
      zone: CardZone,
      cardInstanceId?: string,
    ) =>
      getCardClickAction(
        state,
        state.gameState.me.playerId,
        card,
        zone,
        state.gameState.me.resources,
        state.selectedCards,
        selectCostReduction.unwrapped(state, card),
        state.gameState.buyRestrictions,
        state.gameState.playThenBuyRestrictions,
        cardInstanceId,
        state.gameState.me.activeChoice,
      ),
    selectActiveChoice: (state) => state.gameState.me.activeChoice,
    selectSelectedCards: (state) => state.selectedCards,
    selectSelectedOptions: (state) => state.selectedOptions,
    selectChoiceSatisfied: (state) => {
      if (!state.gameState.me.activeChoice) {
        return false;
      }
      if (state.gameState.me.activeChoice.$type === "select") {
        const { minCount, maxCount } = (
          state.gameState.me.activeChoice as PlayerSelectChoice
        ).filter;
        const count = state.selectedCards.length;
        return (
          count >= (minCount ?? 0) && count <= (maxCount ?? Number.MAX_VALUE)
        );
      } else if (state.gameState.me.activeChoice.$type === "categorize") {
        return true;
      } else if (state.gameState.me.activeChoice.$type === "arrange") {
        return true;
      } else if (state.gameState.me.activeChoice.$type === "react") {
        return state.selectedCards.length === 1;
      } else if (state.gameState.me.activeChoice.$type === "effect") {
        const { minCount, maxCount } = (
          state.gameState.me.activeChoice as PlayerEffectChoice
        );
        const count = state.selectedOptions.length;
        return (
          count >= (minCount ?? 0) && count <= (maxCount ?? Number.MAX_VALUE)
        );
      } else if (state.gameState.me.activeChoice.$type === "cardname") {
        return state.selectedCards.length === 1;
      }
      return false;
    },
    selectCategorizations: (state) => state.categorizedCards,
    selectArrangedCards: (state) => state.arrangedCards,
    selectGameResult: (state) => state.gameState.gameResult,
    selectCostReduction: (state, card: CardData) => state.gameState.costReductions
      .filter(cr => intersect(cr.cardTypes, card.types).length > 0)
      .reduce((acc, cr) => acc + cr.amount, 0),
  },
});

function intersect<T>(first: T[], second: T[]): T[] {
  return first.filter(t => second.includes(t));
}

export const selectKindgomCardIds = createSelector([gameSlice.selectors.selectKingdomCards], cards => cards.map(pile => pile.cardId));
export const selectNonDefaultKingdomCardIds = createSelector([selectKindgomCardIds], (ids) => ids.filter(id => ![5, 6, 7, 8, 9, 10, 11].includes(id)));

// Action creators are generated for each case reducer function.
export const {
  updateState,
  toggleCard,
  clearSelectedCards,
  toggleOption,
  cardCategorized,
  cardsArranged,
  clearGame,
  gameChanged
} = gameSlice.actions;

// Selectors returned by `slice.selectors` take the root state as their first argument.
export const {
  selectGameId,
  selectGameDisplayName,
  selectKingdomCards,
  selectPlayerIds,
  selectCurrentPlayer,
  selectActivePlayer,
  selectMyPlayerId,
  selectActive,
  selectOpponents,
  selectPhase,
  selectMyName,
  selectStatus,
  selectTrash,
  selectReveal,
  selectTurn,
  selectHand,
  selectDeckCount,
  selectDiscardCount,
  selectDiscardTopCard,
  selectInPlay,
  selectPrivateReveal,
  selectResources,
  selectCurrentPlayerResources,
  selectHandValue,
  selectLog,
  selectCardClickAction,
  selectActiveChoice,
  selectSelectedCards,
  selectSelectedOptions,
  selectChoiceSatisfied,
  selectCategorizations,
  selectArrangedCards,
  selectGameResult,
  selectCostReduction
} = gameSlice.selectors;
