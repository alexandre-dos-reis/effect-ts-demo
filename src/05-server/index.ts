import { BunHttpServer, BunRuntime } from "@effect/platform-bun";
import { Effect, Layer, Schema } from "effect";
import { HttpRouter, HttpServer } from "effect/http";
import {
  HttpApi,
  HttpApiBuilder,
  HttpApiEndpoint,
  HttpApiGroup,
} from "effect/http-api";

// Declaration
class HealthGroup extends HttpApiGroup.make("health")
  .add(HttpApiEndpoint.get("get", "/", { success: Schema.String }))
  .prefix("/health") {}

class TodosGroup extends HttpApiGroup.make("todos")
  .add(HttpApiEndpoint.get("get", "/", { success: Schema.String }))
  .prefix("/todos") {}

class Api extends HttpApi.make("Api").add(HealthGroup).add(TodosGroup) {}

// Implementation
const HealthGroupLive = HttpApiBuilder.group(Api, "health", (handlers) =>
  Effect.gen(function* () {
    yield* Effect.logDebug("HealthGroupLive");
    return handlers.handle("get", () => Effect.succeed("OK"));
  }),
);

const TodosGroupLive = HttpApiBuilder.group(Api, "todos", (handlers) =>
  Effect.gen(function* () {
    yield* Effect.logDebug("TodosGroupLive");
    return handlers.handle("get", () => Effect.succeed("OK"));
  }),
);

const ApiLive = HttpApiBuilder.layer(Api).pipe(
  Layer.provide([HealthGroupLive, TodosGroupLive]),
);

// main
const buildHttpLive = <E>(
  runtimeHttpServer: Layer.Layer<
    | HttpServer.HttpServer
    | Layer.Success<typeof BunHttpServer.layerHttpServices>,
    E
  >,
) =>
  Layer.launch(
    HttpRouter.serve(ApiLive).pipe(Layer.provide(runtimeHttpServer)),
  );

// Here we use Bun but we could use nodejs runtime, this is runtime agnostic.
BunRuntime.runMain(buildHttpLive(BunHttpServer.layer({ port: 3000 })));
