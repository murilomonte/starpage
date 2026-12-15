import type { ConfigError } from "../config/validate.ts";

interface ConfigErrorsProps {
  errors: ConfigError[];
}

/** Lists the problems found in config.yaml. */
export function ConfigErrors({ errors }: ConfigErrorsProps) {
  return (
    <section className="config-errors" role="alert">
      <h1>config.yaml has problems</h1>
      <ErrorList errors={errors} />
    </section>
  );
}

/** Each problem with its line and field path, when known. */
export function ErrorList({ errors }: ConfigErrorsProps) {
  return (
    <ul className="error-list">
      {errors.map((error, index) => (
        <li key={index}>
          {location(error) && <code>{location(error)}</code>} {error.message}
        </li>
      ))}
    </ul>
  );
}

function location(error: ConfigError): string {
  const line = error.line === undefined ? "" : `line ${error.line}`;
  return [line, error.path].filter(Boolean).join(" · ");
}
