# OpenAPI 3.1 Constructor MVP (pseudo-multi-project)

This MVP is a browser-only prototype that allows managing multiple API design projects in localStorage.

## Implemented

- pseudo-multi-project storage (`localStorage`)
- OpenAPI version pinned to `3.1.0`
- `components/schemas` creation + JSON editing
- `paths` + HTTP method operations
- response schema as inline JSON Schema or `$ref` to `#/components/schemas/...`
- JSON preview + export/import

## Product direction and standards

Design choices align with:

- OpenAPI 3.1.0 specification: https://spec.openapis.org/oas/v3.1.0.html
- Google API design guidance: https://docs.cloud.google.com/apis/docs/overview
- Microsoft REST API Guidelines: https://github.com/microsoft/api-guidelines

## Run

Open `index.html` in a browser.
