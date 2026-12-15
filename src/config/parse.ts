import { isNode, LineCounter, parseDocument, type Document } from "yaml";
import type { Config } from "./schema.ts";
import {
  validateConfig,
  type LineLocator,
  type ValidationResult,
} from "./validate.ts";

/** Validates the data of a YAML file, locating fields with `locate`. */
export type Validator<T> = (
  data: unknown,
  locate: LineLocator,
) => ValidationResult<T>;

/**
 * Returns a locator for the nodes of `document`. A path that does not exist,
 * such as a missing required field, resolves to its closest existing parent.
 */
function lineLocator(document: Document, lines: LineCounter): LineLocator {
  return (path) => {
    for (let length = path.length; length > 0; length--) {
      const node = document.getIn(path.slice(0, length), true);
      if (isNode(node) && node.range) {
        return lines.linePos(node.range[0]).line;
      }
    }
    return undefined;
  };
}

/** Parses the text of config.yaml and validates it. */
export function parseConfigText(text: string): ValidationResult<Config> {
  return parseYaml(text, validateConfig);
}

/**
 * Parses YAML text and validates it with `validate`. Syntax errors and
 * validation errors both come with their line in the file.
 */
export function parseYaml<T>(
  text: string,
  validate: Validator<T>,
): ValidationResult<T> {
  const lines = new LineCounter();
  const document = parseDocument(text, {
    prettyErrors: true,
    lineCounter: lines,
  });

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

  return validate(document.toJS(), lineLocator(document, lines));
}
