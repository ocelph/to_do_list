// Configures Amplify and mounts the React app.
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@aws-amplify/ui-react/styles.css";
import "./index.css";
import { Amplify } from "aws-amplify";
import { I18n } from "aws-amplify/utils";
import outputs from "../amplify_outputs.json";

Amplify.configure(outputs);
// Give users a next step if Cognito cannot send a password reset code.
I18n.putVocabularies({
  en: {
    "Cannot reset password for the user as there is no registered/verified email or phone_number":
      "We couldn't send a reset code to that email. Check the address, or finish creating your account first.",
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
