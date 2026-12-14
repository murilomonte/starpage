import { isNode, LineCounter, parseDocument, type Document } from "yaml";
import {
  validateConfig,
  type LineLocator,
  type ValidationResult,
} from "./validate.ts";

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
export function parseConfigText(text: string): ValidationResult {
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

  return validateConfig(document.toJS(), lineLocator(document, lines));
}
