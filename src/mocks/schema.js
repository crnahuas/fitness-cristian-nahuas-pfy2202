import { buildSchema, graphql } from "graphql";
import { workouts } from "./data.js";

const schema = buildSchema(`
  type Exercise { name: String!, sets: Int!, repetitions: String!, rest: Int! }
  type Workout { id: ID!, title: String!, duration: Int!, category: String!, level: String!, description: String!, equipment: String!, calories: Int!, exercises: [Exercise!]! }
  type Query { workout(id: ID!): Workout }
`);
export function executeWorkoutQuery(source, variableValues, operationName) {
  return graphql({
    schema,
    source,
    variableValues,
    operationName,
    rootValue: {
      workout: ({ id }) => workouts.find((item) => item.id === id) ?? null,
    },
  });
}
