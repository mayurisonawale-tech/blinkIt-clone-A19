/**
 * Production environment (the default build).
 * `ng serve` / `ng build --configuration development` swaps this file for
 * environment.development.ts — see fileReplacements in angular.json.
 */
export const environment = {
  production: true,
  /** Deployed API base URL. Must end with a trailing slash. */
  apiUrl: 'https://blinkit-clone-api-dnun.onrender.com/',
} as const;
