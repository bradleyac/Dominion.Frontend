import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { selectServerOnline, setServerOnline } from "./networkStatusSlice";

const API_URL = import.meta.env.VITE_API_URL;

export function useReadyCheck() {
  const dispatch = useAppDispatch();
  const ready = useAppSelector(selectServerOnline);

  function readyCheck() {
    fetch(`${API_URL}/ready`)
      .then(_ => dispatch(setServerOnline(true)))
      .catch(_ => setTimeout(readyCheck, 1000))
  }

  useEffect(() => {
    readyCheck();
  })

  return ready;
}