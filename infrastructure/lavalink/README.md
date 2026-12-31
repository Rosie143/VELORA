# Lavalink deployment notes

VELORA connects to an externally hosted Lavalink v4 node through Shoukaku.

For the free-first development phase, obtain a Lavalink v4 endpoint and credentials from the hosting provider, then configure these secrets in the bot host:

- `LAVALINK_HOST`: hostname only, without a protocol prefix
- `LAVALINK_PORT`: node port (defaults to 2333)
- `LAVALINK_PASSWORD`: the node's Lavalink password
- `LAVALINK_SECURE`: `true` when the provider requires TLS, otherwise `false`

Do not commit node passwords, provider tokens, YouTube OAuth refresh tokens, or other credentials. Do not expose an unauthenticated Lavalink REST/WebSocket port to the public internet.

A self-hosted Lavalink service can be added to the deployment stack later. Pin the Lavalink server and plugin versions together and use the official Lavalink configuration documentation before enabling source plugins.
