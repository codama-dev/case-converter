/**
 * TOOL CONFIGURATION
 *
 * Update these values for each new tool.
 * This is the single source of truth for tool-specific settings.
 */

export const TOOL_CONFIG = {
  /** Display name of the tool (e.g. "JSON Formatter") */
  name: 'Case Converter',

  /** Short tagline (e.g. "Format and validate JSON instantly") */
  tagline: 'Convert text case instantly',

  /** Full URL of the deployed tool */
  url: 'https://free-case-converter.codama.dev/',

  /** localStorage key prefix to avoid collisions between tools */
  storagePrefix: 'codama-case-converter',
} as const
