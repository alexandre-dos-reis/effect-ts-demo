import {
  HttpApi,
  HttpApiBuilder,
  HttpApiEndpoint,
  HttpApiGroup,
  HttpServer,
} from "@effect/platform";
import { BunHttpServer, BunRuntime } from "@effect/platform-bun";
import { Effect, Layer, Schema } from "effect";
import { serve as bunServe } from "bun";
import type { HttpPlatform } from "@effect/platform/HttpPlatform";
import type { BunContext } from "@effect/platform-bun/BunContext";

// Declaration
class HealthGroup extends HttpApiGroup.make("health")
  .add(HttpApiEndpoint.get("get", "/").addSuccess(Schema.String))
  .prefix("/health") {}

class TodosGroup extends HttpApiGroup.make("todos")
  .add(HttpApiEndpoint.get("get", "/").addSuccess(Schema.String))
  .prefix("/todos") {}

const Api = HttpApi.make("Api").add(HealthGroup).add(TodosGroup);

// Implementation
const HealthGroupLive = HttpApiBuilder.group(Api, "health", (handlers) => {
  return Effect.gen(function* () {
    yield* Effect.logDebug("HealthGroupLive");
    return handlers.handle("get", () => Effect.succeed("OK"));
  });
});

const TodosGroupLive = HttpApiBuilder.group(Api, "todos", (handlers) => {
  return Effect.gen(function* () {
    yield* Effect.logDebug("TodosGroupLive");
    return handlers.handle("get", () => Effect.succeed("OK"));
  });
});

const ApiLive = HttpApiBuilder.api(Api).pipe(
  Layer.provide([HealthGroupLive, TodosGroupLive]),
);

// main
const buildHttpLive = <
  TLayer extends Layer.Layer<
    HttpPlatform | HttpServer.HttpServer | BunContext,
    never,
    never
  >,
>(
  runtimeHttpServer: TLayer,
) =>
  Layer.launch(
    HttpApiBuilder.serve().pipe(
      HttpServer.withLogAddress,
      Layer.provide([ApiLive, runtimeHttpServer]),
    ),
  );

// Here we use Bun but we could use nodejs runtime, this is runtime agnostic.
BunRuntime.runMain(buildHttpLive(BunHttpServer.layer(bunServe)));
