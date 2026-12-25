# Security policy

This repository holds starter templates and a design system for websites and web apps. It ships no server and handles
no user data itself, but apps created from it inherit its code: the scripts in `design/js/`, the router, the service
worker and the dev server. Security reports are welcome.

## Supported versions

Only the latest commit on `main` gets fixes.

## Reporting a vulnerability

Please do not open a public issue.

Use GitHub private vulnerability reporting: the repository tab **Security**, then **Report a vulnerability**.

Include what you found, the file and line, the steps to reproduce and the impact you expect. Never send real
personal data, credentials or tokens.

This project is maintained by one person in spare time. The aim is to confirm receipt within 7 days, give a first
assessment within 30 days, and publish a fix and an advisory as soon as reasonably possible. Please allow up to 90
days before you disclose. You get credit in the advisory if you want it. There is no bug bounty.

## Scope

In scope: everything in this repository, including the scaffold script (`scripts/create.mjs`), the dev server
(`scripts/dev-server.mjs`) and the code the templates copy into new apps.

Out of scope: apps created from the templates (report those to their own maintainers), third-party packages and
fonts (report them upstream), and any service you do not own.

## Things worth knowing

- The dev server is for local development only. It binds to `127.0.0.1` by default (`--host 0.0.0.0` opens it to the
  local network, for testing on a phone; only use that on a network you trust), sends no cache headers and refuses paths
  outside its folders, but it is not hardened for production use.
- Templates have no runtime dependencies and load no scripts, fonts or styles from other origins. If you add one,
  add a Content Security Policy and pin it with integrity attributes.
- The scaffold script inserts the app name and description into HTML, JavaScript and JSON. It accepts only plain
  characters for that reason. If you relax that check, escape per output type.
- The service worker in `templates/webapp` caches the app shell only. Do not cache authenticated API responses in it.
