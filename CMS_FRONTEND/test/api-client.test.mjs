import assert from "node:assert/strict";
import test from "node:test";
import { createApiClient, normalizeApiUrl } from "../src/api-client.mjs";

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 403 ? "Forbidden" : "OK",
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => body,
  };
}

test("API client sends credentials and unwraps CMS responses", async () => {
  const calls = [];
  const client = createApiClient(
    "http://localhost:4000/",
    async (url, options) => {
      calls.push({ url, options });
      return jsonResponse({ success: true, data: [{ slug: "posts" }] });
    },
  );

  assert.deepEqual(await client.collections(), [{ slug: "posts" }]);
  assert.equal(
    calls[0].url,
    "http://localhost:4000/api/metadata/collections?page=1&limit=20",
  );
  assert.equal(calls[0].options.credentials, "include");
});

test("API client sends login data to the auth endpoint", async () => {
  let call;
  const client = createApiClient(
    "http://localhost:4000",
    async (url, options) => {
      call = { url, options };
      return jsonResponse({
        success: true,
        data: { user: { email: "user@example.com" } },
      });
    },
  );

  const result = await client.login("user@example.com", "password123");
  assert.equal(result.user.email, "user@example.com");
  assert.equal(call.url, "http://localhost:4000/api/auth/login");
  assert.equal(call.options.method, "POST");
  assert.equal(call.options.credentials, "include");
  assert.deepEqual(JSON.parse(call.options.body), {
    email: "user@example.com",
    password: "password123",
  });
});

test("API client reports backend permission errors", async () => {
  const client = createApiClient("http://localhost:4000", async () =>
    jsonResponse({ success: false, message: "Forbidden resource" }, 403),
  );
  await assert.rejects(client.records("posts"), /Forbidden resource/);
});

test("API URL rejects paths and embedded credentials", () => {
  assert.throws(
    () => normalizeApiUrl("https://example.com/api"),
    /without a path/,
  );
  assert.throws(
    () => normalizeApiUrl("https://user:pass@example.com"),
    /without a path/,
  );
});
