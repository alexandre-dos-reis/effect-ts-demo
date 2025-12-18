import { Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Effect } from "effect";

// Two ways of writing a program:
// - With generator.
// - With pipe.
// - Or both

// using generator: more imperative.
const genProgram = Effect.gen(function* () {
  const terminal = yield* Terminal.Terminal;
  yield* terminal.display("hello world !");
});

BunRuntime.runMain(genProgram.pipe(Effect.provide(BunTerminal.layer)));

// using pipe: more declarative, but can be hard to read because of nesting.
BunRuntime.runMain(
  Terminal.Terminal.pipe(
    Effect.flatMap((terminal) => terminal.display("hello world !")),
    Effect.provide(BunTerminal.layer),
  ),
);
