import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const base = "http://localhost:8080";
const redirectUri = "http://localhost:8081/oauth2-redirect.html";
const outFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "token-results.json");

function decode(token) {
  const part = token.split(".")[1];
  const padded = part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=");
  return JSON.parse(Buffer.from(padded, "base64").toString("utf8"));
}

function summarize(json) {
  const copy = { ...json };
  const claims = json.access_token ? decode(json.access_token) : null;
  return { response: copy, claims };
}

class Jar {
  constructor() {
    this.map = new Map();
  }
  store(response) {
    for (const cookie of response.headers.getSetCookie?.() ?? []) {
      const [pair] = cookie.split(";");
      const eq = pair.indexOf("=");
      this.map.set(pair.slice(0, eq).trim(), pair.slice(eq + 1));
    }
  }
  header() {
    return [...this.map.entries()].map(([key, value]) => `${key}=${value}`).join("; ");
  }
}

async function request(url, { method = "GET", jar, body, headers = {} } = {}) {
  const response = await fetch(url, {
    method,
    redirect: "manual",
    headers: {
      ...(jar ? { Cookie: jar.header() } : {}),
      ...headers,
    },
    body,
  });
  if (jar) jar.store(response);
  return response;
}

async function loginAndFollow(responseType) {
  const jar = new Jar();
  const auth = new URL(`${base}/realms/yevhenii/protocol/openid-connect/auth`);
  auth.searchParams.set("client_id", "swagger-app");
  auth.searchParams.set("redirect_uri", redirectUri);
  auth.searchParams.set("response_type", responseType);
  auth.searchParams.set("scope", "openid profile email");
  auth.searchParams.set("state", "lab4");

  let response = await request(auth, { jar });
  let html = await response.text();
  const hops = [{ status: response.status, location: response.headers.get("location") }];

  for (let step = 0; step < 8; step++) {
    const location = response.headers.get("location");
    if (location && (location.includes("code=") || location.includes("access_token="))) {
      return { hops, location };
    }
    if (response.status >= 300 && response.status < 400 && location) {
      response = await request(new URL(location, base), { jar });
      html = await response.text();
      hops.push({ status: response.status, location: response.headers.get("location") });
      continue;
    }
    const action = html.match(/<form[^>]*action="([^"]+)"/i)?.[1]?.replace(/&amp;/g, "&");
    if (!action) {
      return { hops, error: "no login form", html: html.slice(0, 1500) };
    }
    response = await request(new URL(action, base), {
      method: "POST",
      jar,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username: "User1", password: "password" }),
    });
    html = await response.text();
    hops.push({ status: response.status, location: response.headers.get("location") });
  }
  return { hops, error: "too many hops", html: html.slice(0, 1500) };
}

async function token(body) {
  const response = await fetch(`${base}/realms/yevhenii/protocol/openid-connect/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  const json = await response.json();
  return { status: response.status, ...summarize(json) };
}

async function userinfo(accessToken) {
  const response = await fetch(`${base}/realms/yevhenii/protocol/openid-connect/userinfo`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return { status: response.status, body: await response.json() };
}

const codeFlow = await loginAndFollow("code");
let authorizationCode = null;
if (codeFlow.location) {
  const url = new URL(codeFlow.location);
  const code = url.searchParams.get("code");
  authorizationCode = await token({
    grant_type: "authorization_code",
    client_id: "swagger-app",
    code,
    redirect_uri: redirectUri,
  });
  authorizationCode.authorizeLocation = codeFlow.location.replace(/code=[^&]+/, "code=<redacted-in-location>");
  authorizationCode.code = code;
}

const implicit = await loginAndFollow("token");
let implicitToken = null;
if (implicit.location) {
  const hash = new URL(implicit.location).hash.slice(1);
  const params = new URLSearchParams(hash);
  const accessToken = params.get("access_token");
  implicitToken = {
    location: implicit.location.replace(/access_token=[^&]+/, "access_token=<see response>"),
    response: Object.fromEntries(params.entries()),
    claims: accessToken ? decode(accessToken) : null,
  };
}

const passwordUser1 = await token({
  grant_type: "password",
  client_id: "swagger-app",
  username: "User1",
  password: "password",
  scope: "openid profile email",
});
const passwordUser2 = await token({
  grant_type: "password",
  client_id: "swagger-app",
  username: "User2",
  password: "password",
  scope: "openid profile email",
});
const passwordUser3 = await token({
  grant_type: "password",
  client_id: "swagger-app",
  username: "User3",
  password: "password",
  scope: "openid profile email",
});
const clientCredentials = await token({
  grant_type: "client_credentials",
  client_id: "service-app",
  client_secret: "service-app-secret",
  scope: "openid profile email",
});

const result = {
  authorizationCode: {
    login: { hops: codeFlow.hops, error: codeFlow.error, html: codeFlow.html },
    token: authorizationCode,
    userinfo: authorizationCode?.response?.access_token
      ? await userinfo(authorizationCode.response.access_token)
      : null,
  },
  implicit: {
    login: { hops: implicit.hops, error: implicit.error, html: implicit.html },
    token: implicitToken,
    userinfo: implicitToken?.response?.access_token
      ? await userinfo(implicitToken.response.access_token)
      : null,
  },
  password: {
    user1: passwordUser1,
    user2: passwordUser2,
    user3: passwordUser3,
    userinfo: passwordUser1.response?.access_token
      ? await userinfo(passwordUser1.response.access_token)
      : null,
  },
  clientCredentials: {
    token: clientCredentials,
    userinfo: clientCredentials.response?.access_token
      ? await userinfo(clientCredentials.response.access_token)
      : null,
  },
};

fs.writeFileSync(outFile, JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  authCodeStatus: authorizationCode?.status ?? codeFlow.error,
  authCodeRoles: authorizationCode?.claims?.realm_access?.roles,
  implicitError: implicit.error,
  implicitRoles: implicitToken?.claims?.realm_access?.roles,
  passwordStatus: passwordUser1.status,
  passwordRoles: {
    user1: passwordUser1.claims?.realm_access?.roles,
    user2: passwordUser2.claims?.realm_access?.roles,
    user3: passwordUser3.claims?.realm_access?.roles,
  },
  clientStatus: clientCredentials.status,
  clientUser: clientCredentials.claims?.preferred_username,
  userinfo: result.password.userinfo,
}, null, 2));
