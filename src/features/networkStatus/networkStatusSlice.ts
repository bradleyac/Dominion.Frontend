import { PayloadAction } from "@reduxjs/toolkit";
import { createAppSlice } from "../../app/createAppSlice";

const initialState = {
  server: {
    online: false
  }
}

export const networkStatusSlice = createAppSlice({
  name: "network",
  initialState,
  reducers: (create) => ({
    setServerOnline: create.reducer(
      (state, action: PayloadAction<boolean>) => {
        state.server.online = action.payload;
      },
    ),
  }),
  selectors: {
    selectServerOnline: (state) => state.server.online
  }
});

export const { setServerOnline } = networkStatusSlice.actions;
export const { selectServerOnline } = networkStatusSlice.selectors;
