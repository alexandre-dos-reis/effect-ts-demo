import { BunFileSystem, BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Effect, FileSystem, Schema, Terminal } from "effect";
import { join } from "path";

const usersParser = Schema.fromJsonString(
  Schema.Array(
    Schema.Struct({
      name: Schema.String,
      age: Schema.Number,
    }),
  ),
);

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const jsonFile = yield* Effect.mapError(
    fs.readFileString(join(import.meta.dir, "users.json")),
    () => "Failed to read users.json",
  );

  const users = yield* Effect.mapError(
    Schema.decodeUnknownEffect(usersParser)(jsonFile),
    () => "Failed to decode json",
  );

  const terminal = yield* Terminal.Terminal;
  yield* terminal.display(
    users.map((u) => `user ${u.name} is ${u.age} years old`).join(", "),
  );
});

BunRuntime.runMain(
  program.pipe(Effect.provide([BunFileSystem.layer, BunTerminal.layer])),
);
