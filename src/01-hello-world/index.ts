import { Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Effect } from "effect";

const program = Effect.gen(function* () {
  const terminal = yield* Terminal.Terminal;
  yield* terminal.display("hello world !");
});

BunRuntime.runMain(program.pipe(Effect.provide(BunTerminal.layer)));
