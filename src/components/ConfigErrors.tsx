import type { ConfigError } from "../config/validate.ts";

interface ConfigErrorsProps {
  /** Name of the file, like `config.yaml`. */
  file: string;
  errors: ConfigError[];
}

/** Lists the problems found in a config file, in place of the page. */
export function ConfigErrors({ file, errors }: ConfigErrorsProps) {
  return (
    <section className="config-errors" role="alert">
      <h1>{file} has problems</h1>
      <ErrorList errors={errors} />
    </section>
  );
}

/** Each problem with its line and field path, when known. */
export function ErrorList({ errors }: { errors: ConfigError[] }) {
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
