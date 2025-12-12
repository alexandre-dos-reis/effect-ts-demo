import { FetchHttpClient, HttpClient, Terminal } from "@effect/platform";
import { BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Effect, Schema } from "effect";

const URL = "https://jsonplaceholder.typicode.com/users";

const usersSchema = Schema.Array(
  Schema.Struct({
    id: Schema.Int,
    name: Schema.String,
    email: Schema.String,
  }),
);

const fetchEffect = <S extends Schema.Schema<any, any>>(
  url: string,
  schema: S,
  errorMessage?: string,
): Effect.Effect<S["Type"], string, HttpClient.HttpClient> =>
  Effect.gen(function* () {
    const client = yield* HttpClient.HttpClient;

    const res = yield* Effect.orElseFail(
      client.get(url),
      () => `Failed to fetch ${URL}`,
    );

    const body = yield* Effect.orElseFail(
      res.json,
      () => "Failed to parse json",
    );

    return yield* Effect.orElseFail(
      Schema.decodeUnknown(schema)(body, { onExcessProperty: "ignore" }),
      () => errorMessage || "Failed to decode to schema",
    );
  });

const program = Effect.gen(function* () {
  const res = yield* fetchEffect(URL, usersSchema).pipe(
    Effect.scoped,
    Effect.provide(FetchHttpClient.layer),
  );

  const terminal = yield* Terminal.Terminal;
  yield* terminal.display(res.map((u) => `${u.name}: ${u.email}`).join("\n"));
});

BunRuntime.runMain(program.pipe(Effect.provide(BunTerminal.layer)));
