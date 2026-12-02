// Defines the Task model and its server-side access rules.
import { type ClientSchema, a, defineData } from "@aws-amplify/backend";

const schema = a.schema({
  TaskStatus: a.enum(["TODO", "IN_PROGRESS", "COMPLETED"]),
  Task: a
    .model({
      title: a.string().required(),
      description: a.string(),
      status: a.ref("TaskStatus").required(),
      dueDate: a.date(),
      completedAt: a.datetime(),
      // Amplify fills in the owner. Clients cannot reassign it (N5).
      owner: a.string().authorization((allow) => [allow.owner().to(["read", "delete"])]),
    })
    // AppSync lets each signed-in user access only their own tasks (N5).
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

/** Defines the Task API with Cognito user-pool authorization. */
export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: "userPool" },
});
