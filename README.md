# Dog Eared

Search for a book and meet the dog breed that matches it.

> **This is a demo, not a production app.** It was made to get people excited about making simple websites with APIs. To keep things simple, its security is naive, and it isn't suitable for deployment.

## How it works

1. `index.js` searches Google Books.
2. `match.js` asks Jev how well each adjective in `adjectives.json` describes the book.
3. It picks the breed from [dogapi.dog](https://dogapi.dog) whose three best-fitting adjectives score highest on average.

## Running it

Create `env.js` with your own keys:

```js
export const ENV = {
  GOOGLE_BOOKS_KEY: "",
  JEV_URL: "",
  JEV_KEY: "",
  JEV_HEADERS: {},
};
```

- `JEV_URL`: where to send Jev requests. Any provider with a `/systemone` endpoint should work, such as TypeSafe's `https://api.typesafe.ai/v1/systemone`.
- `JEV_KEY`: your API key for that provider.
- `JEV_HEADERS`: extra headers to send, such as a key for your CORS proxy.

Then start a local server and open http://localhost:8080:

```sh
npx live-server
```

Keys in `env.js` are visible to anyone who can load the page, so only run this locally. Don't deploy it as is.

## CORS and the proxy

As of December 2026, TypeSafe's Jev endpoint doesn't allow browser requests from `http://localhost:8080`, so point `JEV_URL` at a CORS proxy, for example `https://your-proxy.example/?https://api.typesafe.ai/v1/systemone`.

The proxy must handle the preflight and allow your origin, `Authorization`, `Content-Type` and anything in `JEV_HEADERS`. It sees your API key, so use one you trust, and don't leave it open: origin checks alone won't stop non-browser clients.
