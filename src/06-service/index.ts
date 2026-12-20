import { BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Context, Effect, Layer, Terminal } from "effect";

// Declaration and Implementation
// (Effect.Service from v3 is replaced by Context.Service in v4)
class Hello extends Context.Service<Hello>()("Hello", {
  make: Effect.succeed({
    sayHi: <T extends string>(name?: T) =>
      Effect.succeed(`Hello ${name ?? "World"}` as const),
  }),
}) {
  // Layers are no longer generated automatically: define them explicitly.
  static readonly layer = Layer.effect(this, this.make);
}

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
      // Access Implementation with the layer
      Hello.layer,
    ]),
  ),
);
