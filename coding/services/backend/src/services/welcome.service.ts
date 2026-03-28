export const WELCOME_MESSAGE =
  'Welcome to the Moonshot Event-Driven Architecture!';

export type WelcomeResponseBody = {
  message: string;
  timestamp: string;
};

export function buildWelcomeBody(): WelcomeResponseBody {
  return {
    message: WELCOME_MESSAGE,
    timestamp: new Date().toISOString(),
  };
}
