import { FileSystem, Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal, BunFileSystem } from "@effect/platform-bun";
import { Effect, Layer, Schema } from "effect";
import { join } from "path";

const usersParser = Schema.parseJson(
  Schema.Array(
    Schema.Struct({
      name: Schema.String,
      age: Schema.Number,
    }),
  ),
);

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const jsonFile = yield* Effect.orElseFail(
    fs.readFileString(join(import.meta.dir, "users.json")),
    () => "Failed to read users.json",
  );

  const users = yield* Effect.orElseFail(
    Schema.decodeUnknown(usersParser)(jsonFile),
    () => "Failed to decode json",
  );

  const terminal = yield* Terminal.Terminal;
  yield* terminal.display(
    users.map((u) => `user ${u.name} is ${u.age} years old`).join(", "),
  );
});

BunRuntime.runMain(
  program.pipe(
    Effect.provide(Layer.mergeAll(BunFileSystem.layer, BunTerminal.layer)),
  ),
);
