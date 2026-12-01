import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  AuthProvider,
  TAuthConfig,
  TRefreshTokenExpiredEvent,
} from "react-oauth2-code-pkce";
import { Provider } from "react-redux";
import { HashRouter, Route, Routes } from "react-router";
import { store } from "./app/store";
import { GameList } from "./features/gameList/GameList";
import { Landing } from "./features/landing/Landing";
import "./index.css";
const URL = import.meta.env.VITE_API_URL;

const authConfig: TAuthConfig = {
  clientId:
    "515082896158-m9qtkkba1tviq45ou8p5r83a86qoltgs.apps.googleusercontent.com",
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  tokenEndpoint: `${URL}/auth/token`,
  redirectUri: `${window.location.protocol}//${window.location.host}`,
  scope: "openid profile email",
  extraAuthParameters: {
    access_type: "offline",
    prompt: "consent"
  },
  decodeToken: false,
  autoLogin: false,
  storage: "session",
  refreshTokenExpiresIn: 86400, // 24 hours
  onRefreshTokenExpire: (event: TRefreshTokenExpiredEvent) => event.logIn(),
};

const container = document.getElementById("root");

if (container) {
  const root = createRoot(container);

  root.render(
    <StrictMode>
      <Provider store={store}>
        <AuthProvider authConfig={authConfig}>
          <HashRouter>
            <Routes>
              <Route index element={<Landing />} />
              {/* <Route element={<Layout />}> */}
              <Route path="games" element={<GameList />} />
              {/* </Route> */}
            </Routes>
          </HashRouter>
        </AuthProvider>
      </Provider >
    </StrictMode >
  );
} else {
  throw new Error(
    "Root element with ID 'root' was not found in the document. Ensure there is a corresponding HTML element with the ID 'root' in your HTML file.",
  );
}
