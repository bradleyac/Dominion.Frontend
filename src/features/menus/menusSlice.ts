import { PayloadAction } from "@reduxjs/toolkit";
import { createAppSlice } from "../../app/createAppSlice";

export type MenusState = {
  trayOpen: boolean
};

const initialState = {
  trayOpen: false
}

export const menusSlice = createAppSlice({
  name: "menus",
  initialState,
  reducers: (create) => ({
    setTrayOpen: create.reducer(
      (state, action: PayloadAction<boolean>) => {
        state.trayOpen = action.payload;
      },
    ),
  }),
  selectors: {
    selectTrayOpen: (state) => state.trayOpen
  }
});

export const { setTrayOpen } = menusSlice.actions;

export const { selectTrayOpen } = menusSlice.selectors;
