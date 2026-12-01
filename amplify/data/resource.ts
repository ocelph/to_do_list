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
      owner: a.string().authorization((allow) => [allow.owner().to(["read", "delete"])]),
    })
    .authorization((allow) => [allow.owner()]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: { defaultAuthorizationMode: "userPool" },
});
