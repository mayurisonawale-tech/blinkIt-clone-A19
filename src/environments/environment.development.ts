/**
 * Development environment, used by `ng serve`.
 * Run the API locally with `npm start` inside blinkit-delivery-app-API/blinkit-clone-api.
 */
export const environment = {
  production: false,
  /** Local API base URL. Must end with a trailing slash. */
  apiUrl: 'http://localhost:3000/',
} as const;
