import { Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Effect } from "effect";

// Helper to create a Tag and Layer
// Declaration and Implementation
class Hello extends Effect.Service<Hello>()("Hello", {
  sync: () => ({
    sayHi: <T extends string>(name?: T) =>
      Effect.succeed(`Hello ${name ?? "World"}` as const),
  }),
}) {}

const program = Effect.gen(function* () {
  // first dep
  const hello = yield* Hello;
  const hi = yield* hello.sayHi("Alex");

  // second dep
  const terminal = yield* Terminal.Terminal;
  yield* terminal.display(hi);
});

BunRuntime.runMain(
  program.pipe(
    Effect.provide([
      BunTerminal.layer,
      // Access Implementation with Default
      Hello.Default,
    ]),
  ),
);
