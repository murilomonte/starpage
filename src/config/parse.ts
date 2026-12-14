import { parseDocument } from "yaml";
import { validateConfig, type ValidationResult } from "./validate.ts";

/** Parses the text of config.yaml and validates it. */
export function parseConfigText(text: string): ValidationResult {
  const document = parseDocument(text, { prettyErrors: true });

  if (document.errors.length > 0) {
    return {
      success: false,
      errors: document.errors.map((error) => ({
        path: "",
        line: error.linePos?.[0].line,
        message: error.message.replace(/ at line \d+, column \d+:[\s\S]*$/, ""),
      })),
    };
  }

  return validateConfig(document.toJS());
}
