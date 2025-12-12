import { FileSystem, Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal, BunFileSystem } from "@effect/platform-bun";
import { Effect } from "effect";

const program = Effect.gen(function* () {
  const fs = yield* FileSystem.FileSystem;

  const message = yield* Effect.orElseSucceed(
    fs.readFileString("./hello.txt", "utf8"),
    () => "Failed to read file but hello !",
  );

  const terminal = yield* Terminal.Terminal;
  yield* terminal.display(message);
});

BunRuntime.runMain(
  program.pipe(
    Effect.provide(BunTerminal.layer),
    Effect.provide(BunFileSystem.layer),
  ),
);
