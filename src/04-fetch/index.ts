import { BunRuntime, BunTerminal } from "@effect/platform-bun";
import { Effect, Schema, Terminal } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";

const URL = "https://jsonplaceholder.typicode.com/users";

const usersSchema = Schema.Array(
  Schema.Struct({
    id: Schema.Int,
    name: Schema.String,
    email: Schema.String,
  }),
);

const fetchEffect = <S extends Schema.Top>(
  url: string,
  schema: S,
  errorMessage?: string,
): Effect.Effect<S["Type"], string, HttpClient.HttpClient | S["DecodingServices"]> =>
  Effect.gen(function* () {
    const client = yield* HttpClient.HttpClient;

    const res = yield* Effect.mapError(
      client.get(url),
      () => `Failed to fetch ${url}`,
    );

    const body = yield* Effect.mapError(
      res.json,
      () => "Failed to parse json",
    );

    // In v4, excess properties are ignored by default.
    return yield* Effect.mapError(
      Schema.decodeUnknownEffect(schema)(body),
      () => errorMessage || "Failed to decode to schema",
    );
  });

const program = Effect.gen(function* () {
  const res = yield* fetchEffect(URL, usersSchema).pipe(
    Effect.provide(FetchHttpClient.layer),
  );

  const terminal = yield* Terminal.Terminal;
  yield* terminal.display(res.map((u) => `${u.name}: ${u.email}`).join("\n"));
});

BunRuntime.runMain(program.pipe(Effect.provide(BunTerminal.layer)));
