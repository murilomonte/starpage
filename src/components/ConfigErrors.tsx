import type { ConfigError } from "../config/validate.ts";

interface ConfigErrorsProps {
  errors: ConfigError[];
}

/** Lists the problems found in config.yaml. */
export function ConfigErrors({ errors }: ConfigErrorsProps) {
  return (
    <section className="config-errors" role="alert">
      <h1>config.yaml has problems</h1>
      <ul>
        {errors.map((error, index) => (
          <li key={index}>
            {location(error) && <code>{location(error)}</code>} {error.message}
          </li>
        ))}
      </ul>
    </section>
  );
}

function location(error: ConfigError): string {
  if (error.line !== undefined) return `line ${error.line}`;
  return error.path;
}
