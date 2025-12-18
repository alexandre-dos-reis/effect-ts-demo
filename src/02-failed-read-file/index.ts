import { FileSystem, Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal, BunFileSystem } from "@effect/platform-bun";
import { Effect } from "effect";

BunRuntime.runMain(
  Effect.gen(function* () {
    const fs = yield* FileSystem.FileSystem;

    const message = yield* Effect.orElseSucceed(
      fs.readFileString("./hello.txt", "utf8"),
      () => "Failed to read file but hello !",
    );

    const terminal = yield* Terminal.Terminal;
    return yield* terminal.display(message);
  }).pipe(Effect.provide([BunTerminal.layer, BunFileSystem.layer])),
);
