// Configures the Cognito sign-in resource used by the backend.
import { defineAuth } from '@aws-amplify/backend';

/**
 * Configures email and password sign-in through Cognito (F11).
 * @see https://docs.amplify.aws/gen2/build-a-backend/auth
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
});
