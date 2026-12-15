import { useState } from "react";
import type { ConfigError } from "../config/validate.ts";
import { ErrorList } from "./ConfigErrors.tsx";
import { Icon } from "./Icon.tsx";

interface ConfigWarningProps {
  errors: ConfigError[];
}

/**
 * Notice shown over the page when the latest config.yaml was rejected and
 * the previous valid one is still in use. It can be dismissed.
 */
export function ConfigWarning({ errors }: ConfigWarningProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <section className="config-warning surface" role="status">
      <header>
        <h2>config.yaml has problems</h2>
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
      <ErrorList errors={errors} />
    </section>
  );
}
