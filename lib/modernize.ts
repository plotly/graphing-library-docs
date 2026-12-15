/**
 * Rewrite ES5 idioms in example source to modern JavaScript with lebab:
 * `var` becomes `const` or `let`, callbacks become arrow functions, string
 * concatenation becomes template literals, and object literals use shorthand.
 * Lebab only rewrites what it can prove safe. It leaves a `var` it cannot
 * convert, and it skips a function that uses `this`.
 *
 * @param code - Example source
 * @returns The rewritten source, or the original when lebab cannot parse it
 */
import lebab, { type transformTypes } from "lebab";

const TRANSFORMS: transformTypes[] = ["multi-var", "let", "arrow", "arrow-return", "obj-shorthand", "obj-method", "template", "exponent"];

export function modernize(code: string): string {
  try {
    return lebab.transform(code, TRANSFORMS).code;
  } catch {
    return code;
  }
}
