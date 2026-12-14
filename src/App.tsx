import { useEffect } from "react";
import { ConfigErrors } from "./components/ConfigErrors.tsx";
import { useConfig } from "./config/useConfig.ts";

export function App() {
  const state = useConfig();
  const title = state.status === "ready" ? state.config.title : null;

  useEffect(() => {
    if (title !== null) document.title = title;
  }, [title]);

  switch (state.status) {
    case "loading":
      return null;
    case "error":
      return <ConfigErrors errors={state.errors} />;
    case "ready":
      return <main>{state.config.title}</main>;
  }
}
