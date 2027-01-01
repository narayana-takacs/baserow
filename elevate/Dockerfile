# syntax=docker/dockerfile:1.4
# Elevate build of Baserow: the official image, with its web-frontend rebuilt to
# include the Elevate theme module and without the premium/enterprise modules.
#
# Build from the repository root:
#   docker build -f elevate/Dockerfile -t elevate-baserow:3.0.3 .
#
# BASEROW_VERSION must match the release this branch was merged from
# (web-frontend/package.json "version"); sync-upstream.sh keeps them in step.
ARG BASEROW_VERSION=3.0.3
ARG NODE_BASE_IMAGE=node:24.24.0-trixie-slim

FROM ${NODE_BASE_IMAGE} AS frontend
ENV YARN_CACHE_FOLDER=/tmp/.yarn-cache \
    NUXT_TELEMETRY_DISABLED=1 \
    NODE_OPTIONS=--max-old-space-size=8192
WORKDIR /baserow/web-frontend
COPY web-frontend/package.json web-frontend/yarn.lock ./
RUN --mount=type=cache,target=/tmp/.yarn-cache \
    yarn install --pure-lockfile
COPY web-frontend/ ./
COPY elevate/web-frontend/ /baserow/elevate/web-frontend/
RUN ln -s /baserow/web-frontend/node_modules /baserow/elevate/web-frontend/node_modules
ENV BASEROW_OSS_ONLY=1 \
    ADDITIONAL_MODULES=/baserow/elevate/web-frontend/modules/elevate_theme/module.js
RUN yarn run build

FROM baserow/baserow:${BASEROW_VERSION}
# Replace the stock frontend build as a whole (file types differ between builds).
RUN rm -rf /baserow/web-frontend/.output
COPY --from=frontend --chown=9999:9999 /baserow/web-frontend/.output /baserow/web-frontend/.output
# Run only the MIT-licensed open source edition, frontend and backend.
ENV BASEROW_OSS_ONLY=1
