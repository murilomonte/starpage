import { useState } from "react";
import type { ConfigError } from "../config/validate.ts";
import { ErrorList } from "./ConfigErrors.tsx";
import { Icon } from "./Icon.tsx";

/** The problems found in one config file. */
export interface FileProblems {
  /** Name of the file, like `config.yaml`. */
  file: string;
  errors: ConfigError[];
}

interface ConfigWarningProps {
  problems: FileProblems[];
}

/**
 * Notice shown over the page when the latest version of a config file was
 * rejected and the previous valid one is still in use. It can be dismissed.
 */
export function ConfigWarning({ problems }: ConfigWarningProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const title =
    problems.length === 1
      ? `${problems[0]!.file} has problems`
      : "Config files have problems";

  return (
    <section className="config-warning surface" role="status">
      <header>
        <h2>{title}</h2>
        <button
          type="button"
          className="config-warning-close"
          aria-label="Dismiss"
          onClick={() => setDismissed(true)}
        >
          <Icon name="x" />
        </button>
      </header>
      <p>Showing the last valid version until they are fixed.</p>
      {problems.map(({ file, errors }) => (
        <div key={file} className="config-warning-file">
          {problems.length > 1 && <h3>{file}</h3>}
          <ErrorList errors={errors} />
        </div>
      ))}
    </section>
  );
}
