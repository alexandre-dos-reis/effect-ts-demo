import {
  HttpApi,
  HttpApiBuilder,
  HttpApiEndpoint,
  HttpApiGroup,
  HttpServer,
} from "@effect/platform";
import { BunHttpServer, BunRuntime } from "@effect/platform-bun";
import { Effect, Layer, Schema } from "effect";
import { serve } from "bun";

class HealthGroup extends HttpApiGroup.make("health")
  .add(HttpApiEndpoint.get("get", "/").addSuccess(Schema.String))
  .prefix("/health") {}

const Api = HttpApi.make("Api").add(HealthGroup);

const HealthGroupLive = HttpApiBuilder.group(Api, "health", (handlers) => {
  return Effect.gen(function* () {
    yield* Effect.logDebug("HealthGroupLive");
    return handlers.handle("get", () => Effect.succeed("OK"));
  });
});

const ApiLive = HttpApiBuilder.api(Api).pipe(Layer.provide(HealthGroupLive));

const httpLive = HttpApiBuilder.serve().pipe(
  HttpServer.withLogAddress,
  Layer.provide(ApiLive),
  Layer.provide(BunHttpServer.layer(serve)),
);

BunRuntime.runMain(Layer.launch(httpLive));
