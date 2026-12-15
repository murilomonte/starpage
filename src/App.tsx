import { useEffect } from "react";
import { ConfigErrors } from "./components/ConfigErrors.tsx";
import {
  ConfigWarning,
  type FileProblems,
} from "./components/ConfigWarning.tsx";
import { IconThemeContext } from "./components/Icon.tsx";
import { Wallpaper } from "./components/Wallpaper.tsx";
import type { UserColors } from "./config/colors.ts";
import { COLORS_FILE, CONFIG_FILE } from "./config/files.ts";
import type { Config } from "./config/schema.ts";
import type { FileState } from "./config/state.ts";
import { useYamlFile } from "./config/useYamlFile.ts";
import { Grid } from "./layout/Grid.tsx";
import { useTheme } from "./theme/useTheme.ts";

export function App() {
  const config = useYamlFile(CONFIG_FILE);
  const usesUserColors =
    config.status === "ready" && config.value.theme.colors.source === "user";
  const colors = useYamlFile(COLORS_FILE, usesUserColors);

  if (config.status === "loading") return null;
  if (config.status === "error") {
    return <ConfigErrors file={CONFIG_FILE.name} errors={config.errors} />;
  }
  if (!usesUserColors) {
    return (
      <Home
        config={config.value}
        problems={problems([CONFIG_FILE.name, config])}
      />
    );
  }

  if (colors.status === "loading") return null;
  if (colors.status === "error") {
    return <ConfigErrors file={COLORS_FILE.name} errors={colors.errors} />;
  }
  return (
    <Home
      config={config.value}
      userColors={colors.value}
      problems={problems(
        [CONFIG_FILE.name, config],
        [COLORS_FILE.name, colors],
      )}
    />
  );
}

/** Warnings of the files on screen, for those that have any. */
function problems(
  ...files: [name: string, state: FileState<unknown>][]
): FileProblems[] {
  return files.flatMap(([file, state]) =>
    state.status === "ready" && state.warnings
      ? [{ file, errors: state.warnings }]
      : [],
  );
}

interface HomeProps {
  config: Config;
  userColors?: UserColors;
  problems: FileProblems[];
}

function Home({ config, userColors, problems }: HomeProps) {
  useTheme(config.theme, userColors);

  useEffect(() => {
    document.title = config.title;
  }, [config.title]);

  return (
    <IconThemeContext value={config.theme.icons}>
      <Wallpaper wallpaper={config.theme.wallpaper} />
      <Grid config={config} />
      {problems.length > 0 && <ConfigWarning problems={problems} />}
    </IconThemeContext>
  );
}
