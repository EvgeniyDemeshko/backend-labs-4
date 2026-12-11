const base = process.env.KEYCLOAK_URL ?? "http://localhost:8080";

const password = "password";
const serviceSecret = "service-app-secret";

async function waitReady() {
  for (let attempt = 1; attempt <= 90; attempt++) {
    try {
      const response = await fetch(`${base}/realms/master`);
      if (response.ok) return;
    } catch {
      // Keycloak is still booting.
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error("Keycloak не відповів на /realms/master");
}

async function adminToken() {
  const body = new URLSearchParams({
    client_id: "admin-cli",
    grant_type: "password",
    username: "admin",
    password: "admin",
  });
  const response = await fetch(
    `${base}/realms/master/protocol/openid-connect/token`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    },
  );
  if (!response.ok) {
    throw new Error(`Admin token ${response.status}: ${await response.text()}`);
  }
  return (await response.json()).access_token;
}

async function api(token, path, { method = "GET", body } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  const parsed = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const error = new Error(`${method} ${path} -> ${response.status}: ${text}`);
    error.status = response.status;
    throw error;
  }
  return { body: parsed, location: response.headers.get("location") };
}

function idFromLocation(location) {
  return location.split("/").filter(Boolean).pop();
}

async function ensureRealm(token) {
  const exists = await fetch(`${base}/admin/realms/yevhenii`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (exists.ok) {
    console.log("Realm yevhenii вже існує, конфігурацію не перезаписую.");
    return false;
  }
  await api(token, "/admin/realms", {
    method: "POST",
    body: {
      realm: "yevhenii",
      displayName: "Yevhenii",
      enabled: true,
      sslRequired: "none",
      registrationAllowed: false,
      loginWithEmailAllowed: true,
      duplicateEmailsAllowed: false,
      resetPasswordAllowed: false,
      editUsernameAllowed: false,
    },
  });
  console.log("Створено realm yevhenii");
  return true;
}

async function createClient(token, representation) {
  await api(token, "/admin/realms/yevhenii/clients", {
    method: "POST",
    body: representation,
  });
  const found = await api(
    token,
    `/admin/realms/yevhenii/clients?clientId=${encodeURIComponent(representation.clientId)}`,
  );
  const client = found.body.find((item) => item.clientId === representation.clientId);
  if (!client) throw new Error(`Не знайдено клієнта ${representation.clientId}`);
  return client.id;
}

async function main() {
  await waitReady();
  const token = await adminToken();
  const created = await ensureRealm(token);
  if (!created) return;

  const nestId = await createClient(token, {
    clientId: "nest-app",
    name: "NestJS API",
    description: "Bearer-only клієнт бекенду",
    protocol: "openid-connect",
    enabled: true,
    bearerOnly: true,
    publicClient: false,
    standardFlowEnabled: false,
    implicitFlowEnabled: false,
    directAccessGrantsEnabled: false,
    serviceAccountsEnabled: false,
    fullScopeAllowed: true,
  });

  await createClient(token, {
    clientId: "swagger-app",
    name: "Swagger UI",
    description: "Public-клієнт для Authorization Code, Implicit і Password",
    protocol: "openid-connect",
    enabled: true,
    publicClient: true,
    bearerOnly: false,
    standardFlowEnabled: true,
    implicitFlowEnabled: true,
    directAccessGrantsEnabled: true,
    serviceAccountsEnabled: false,
    fullScopeAllowed: true,
    redirectUris: ["http://localhost:8081/*"],
    webOrigins: ["http://localhost:8081", "+"],
  });

  await createClient(token, {
    clientId: "service-app",
    name: "Service account",
    description: "Confidential-клієнт для Client Credentials",
    protocol: "openid-connect",
    enabled: true,
    publicClient: false,
    bearerOnly: false,
    secret: serviceSecret,
    clientAuthenticatorType: "client-secret",
    standardFlowEnabled: false,
    implicitFlowEnabled: false,
    directAccessGrantsEnabled: false,
    serviceAccountsEnabled: true,
    fullScopeAllowed: true,
    webOrigins: ["http://localhost:8081", "+"],
  });

  for (const role of [
    { name: "admin", description: "Адміністратор API" },
    { name: "user", description: "Користувач API" },
  ]) {
    await api(token, `/admin/realms/yevhenii/clients/${nestId}/roles`, {
      method: "POST",
      body: role,
    });
  }

  await api(token, "/admin/realms/yevhenii/roles", {
    method: "POST",
    body: {
      name: "app-admin",
      description: "Адміністратор застосунку",
      composite: true,
    },
  });
  await api(token, "/admin/realms/yevhenii/roles", {
    method: "POST",
    body: {
      name: "app-user",
      description: "Користувач застосунку",
      composite: true,
    },
  });

  const adminRole = (
    await api(token, `/admin/realms/yevhenii/clients/${nestId}/roles/admin`)
  ).body;
  const userRole = (
    await api(token, `/admin/realms/yevhenii/clients/${nestId}/roles/user`)
  ).body;
  await api(token, "/admin/realms/yevhenii/roles/app-admin/composites", {
    method: "POST",
    body: [adminRole],
  });
  await api(token, "/admin/realms/yevhenii/roles/app-user/composites", {
    method: "POST",
    body: [userRole],
  });

  const groups = {};
  for (const name of ["users", "admins"]) {
    const createdGroup = await api(token, "/admin/realms/yevhenii/groups", {
      method: "POST",
      body: { name },
    });
    groups[name] = idFromLocation(createdGroup.location);
  }

  const appUser = (await api(token, "/admin/realms/yevhenii/roles/app-user")).body;
  const appAdmin = (await api(token, "/admin/realms/yevhenii/roles/app-admin")).body;
  await api(token, `/admin/realms/yevhenii/groups/${groups.users}/role-mappings/realm`, {
    method: "POST",
    body: [appUser],
  });
  await api(token, `/admin/realms/yevhenii/groups/${groups.admins}/role-mappings/realm`, {
    method: "POST",
    body: [appAdmin],
  });

  const users = [
    {
      username: "User1",
      firstName: "User",
      lastName: "One",
      email: "user1@lab.local",
      roles: [appUser],
      groupIds: [groups.users],
    },
    {
      username: "User2",
      firstName: "User",
      lastName: "Two",
      email: "user2@lab.local",
      roles: [appAdmin],
      groupIds: [groups.admins],
    },
    {
      username: "User3",
      firstName: "User",
      lastName: "Three",
      email: "user3@lab.local",
      roles: [appUser, appAdmin],
      groupIds: [groups.users, groups.admins],
    },
  ];

  for (const user of users) {
    const createdUser = await api(token, "/admin/realms/yevhenii/users", {
      method: "POST",
      body: {
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        emailVerified: true,
        enabled: true,
      },
    });
    const userId = idFromLocation(createdUser.location);
    await api(token, `/admin/realms/yevhenii/users/${userId}/reset-password`, {
      method: "PUT",
      body: { type: "password", value: password, temporary: false },
    });
    await api(token, `/admin/realms/yevhenii/users/${userId}/role-mappings/realm`, {
      method: "POST",
      body: user.roles,
    });
    for (const groupId of user.groupIds) {
      await api(token, `/admin/realms/yevhenii/users/${userId}/groups/${groupId}`, {
        method: "PUT",
      });
    }
    console.log(`Створено ${user.username}`);
  }

  console.log("Realm yevhenii налаштовано.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
