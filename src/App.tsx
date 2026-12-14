import { useEffect } from "react";
import { ConfigErrors } from "./components/ConfigErrors.tsx";
import { IconThemeContext } from "./components/Icon.tsx";
import { Wallpaper } from "./components/Wallpaper.tsx";
import type { Config } from "./config/schema.ts";
import { useConfig } from "./config/useConfig.ts";
import { Grid } from "./layout/Grid.tsx";
import { useTheme } from "./theme/useTheme.ts";

export function App() {
  const state = useConfig();

  switch (state.status) {
    case "loading":
      return null;
    case "error":
      return <ConfigErrors errors={state.errors} />;
    case "ready":
      return <Home config={state.config} />;
  }
}

function Home({ config }: { config: Config }) {
  useTheme(config.theme);

  useEffect(() => {
    document.title = config.title;
  }, [config.title]);

  return (
    <IconThemeContext value={config.theme.icons}>
      <Wallpaper wallpaper={config.theme.wallpaper} />
      <Grid config={config} />
    </IconThemeContext>
  );
}
