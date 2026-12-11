# Тестування потоків OAuth 2.0

Realm `yevhenii`, Keycloak http://localhost:8080, OpenAPI-клієнт http://localhost:8081.
Усі відповіді нижче зняті з працюючого сервера. Пароль користувачів: `password`. Секрет `service-app`: `service-app-secret`.

Скріншоти консолі й Swagger лежать у [`screenshots`](screenshots).

## Authorization Code Flow

Браузер відкриває сторінку логіну Keycloak. Після входу сервер повертає `code` на redirect URI, і клієнт обмінює його на токен.

Запит авторизації:

```http
GET /realms/yevhenii/protocol/openid-connect/auth?client_id=swagger-app&redirect_uri=http%3A%2F%2Flocalhost%3A8081%2Foauth2-redirect.html&response_type=code&scope=openid%20profile%20email&state=lab4 HTTP/1.1
Host: localhost:8080
```

Відповідь після логіну `user1`: `302` на

```text
http://localhost:8081/oauth2-redirect.html?state=lab4&session_state=7838715b-0cfa-4ffe-8dcf-6466b70dcbdd&iss=http%3A%2F%2Flocalhost%3A8080%2Frealms%2Fyevhenii&code=6f82f575-8dab-4490-9bcb-66094cbbcb19.7838715b-0cfa-4ffe-8dcf-6466b70dcbdd.e226cac2-f266-4284-88cd-184b75ddb03c
```

Обмін коду:

```http
POST /realms/yevhenii/protocol/openid-connect/token HTTP/1.1
Host: localhost:8080
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&client_id=swagger-app&code=6f82f575-8dab-4490-9bcb-66094cbbcb19.7838715b-0cfa-4ffe-8dcf-6466b70dcbdd.e226cac2-f266-4284-88cd-184b75ddb03c&redirect_uri=http%3A%2F%2Flocalhost%3A8081%2Foauth2-redirect.html
```

Відповідь `200`:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQyMDQsImlhdCI6MTc5Njc4MzkwNCwiYXV0aF90aW1lIjoxNzk2NzgzOTA0LCJqdGkiOiI4MjY3ODE5MS1iNDIyLTQ2ZjgtOGZhOS1jYTk0YjI0ZmFiZTkiLCJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwODAvcmVhbG1zL3lldmhlbmlpIiwiYXVkIjpbIm5lc3QtYXBwIiwiYWNjb3VudCJdLCJzdWIiOiIyNGY3NzY0MS05YTYyLTQ5ZjAtOTlkOS05MzVkN2QxZDViM2MiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJzd2FnZ2VyLWFwcCIsInNlc3Npb25fc3RhdGUiOiI3ODM4NzE1Yi0wY2ZhLTRmZmUtOGRjZi02NDY2YjcwZGNiZGQiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbImh0dHA6Ly9sb2NhbGhvc3Q6ODA4MSJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsib2ZmbGluZV9hY2Nlc3MiLCJ1bWFfYXV0aG9yaXphdGlvbiIsImFwcC11c2VyIiwiZGVmYXVsdC1yb2xlcy15ZXZoZW5paSJdfSwicmVzb3VyY2VfYWNjZXNzIjp7Im5lc3QtYXBwIjp7InJvbGVzIjpbInVzZXIiXX0sImFjY291bnQiOnsicm9sZXMiOlsibWFuYWdlLWFjY291bnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoib3BlbmlkIGVtYWlsIHByb2ZpbGUiLCJzaWQiOiI3ODM4NzE1Yi0wY2ZhLTRmZmUtOGRjZi02NDY2YjcwZGNiZGQiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IlVzZXIgT25lIiwicHJlZmVycmVkX3VzZXJuYW1lIjoidXNlcjEiLCJnaXZlbl9uYW1lIjoiVXNlciIsImZhbWlseV9uYW1lIjoiT25lIiwiZW1haWwiOiJ1c2VyMUBsYWIubG9jYWwifQ.htW-vcrfikSL6byQpvkBYqG7lhxqgYOdnum_yR8UNQ2faURMDJfTqqZePeG91YZLUhvvgiEd-Zwe2j5wQQDCJnQxhp7UsK8zcwjd_oNKw4GxGSSKNlZ0FtQvtlWnM8rnTRCdxVVVAAaByyLmqusbkHj9nhYqqmKGwub4QdLN1wwhNOwUK_IiyaUdl68av2ZKsNTU3SVRUIyT9SZqeNIpoXARhb7kVnTSC6glUvnBggg8lh4QyUhWThpBdNi1wi5UV1pW1oRYznhbh7ZRtt7aMy4b7cepY_G1FX_YAYJc3OAyKO6KPD8H-82aHtg2m_i_S4G_gY36BPSNhyufpeEFUA",
  "expires_in": 300,
  "refresh_expires_in": 1800,
  "refresh_token": "eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIzYjJlZGYyZC0yMjA2LTRkNDAtOWFhZS1hNThiZjk5NDg1MjIifQ.eyJleHAiOjE3OTY3ODU3MDQsImlhdCI6MTc5Njc4MzkwNCwianRpIjoiODA1ZDU5YTItOTYzMS00Nzc1LTkxNzUtZTU2OWU1NjFlNzU4IiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3JlYWxtcy95ZXZoZW5paSIsImF1ZCI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODA4MC9yZWFsbXMveWV2aGVuaWkiLCJzdWIiOiIyNGY3NzY0MS05YTYyLTQ5ZjAtOTlkOS05MzVkN2QxZDViM2MiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoic3dhZ2dlci1hcHAiLCJzZXNzaW9uX3N0YXRlIjoiNzgzODcxNWItMGNmYS00ZmZlLThkY2YtNjQ2NmI3MGRjYmRkIiwic2NvcGUiOiJvcGVuaWQgZW1haWwgcHJvZmlsZSIsInNpZCI6Ijc4Mzg3MTViLTBjZmEtNGZmZS04ZGNmLTY0NjZiNzBkY2JkZCJ9.UOaE31ksuciM9LaIl5nBSI4iC1WsEU6eDg16TxX-u0nLXFvcU_rRBUp58-AixZwdJzJ29gDY9gOGl5sGJgEQbg",
  "token_type": "Bearer",
  "id_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQyMDQsImlhdCI6MTc5Njc4MzkwNCwiYXV0aF90aW1lIjoxNzk2NzgzOTA0LCJqdGkiOiJlNDBiNDViYS0zZjAxLTRiODktYWI3YS1iZDYzYjU1NmU2NmIiLCJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwODAvcmVhbG1zL3lldmhlbmlpIiwiYXVkIjoic3dhZ2dlci1hcHAiLCJzdWIiOiIyNGY3NzY0MS05YTYyLTQ5ZjAtOTlkOS05MzVkN2QxZDViM2MiLCJ0eXAiOiJJRCIsImF6cCI6InN3YWdnZXItYXBwIiwic2Vzc2lvbl9zdGF0ZSI6Ijc4Mzg3MTViLTBjZmEtNGZmZS04ZGNmLTY0NjZiNzBkY2JkZCIsImF0X2hhc2giOiJuN0lXMm1sZzNJLWtzLXBUN1FIOGRRIiwiYWNyIjoiMSIsInNpZCI6Ijc4Mzg3MTViLTBjZmEtNGZmZS04ZGNmLTY0NjZiNzBkY2JkZCIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiVXNlciBPbmUiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJ1c2VyMSIsImdpdmVuX25hbWUiOiJVc2VyIiwiZmFtaWx5X25hbWUiOiJPbmUiLCJlbWFpbCI6InVzZXIxQGxhYi5sb2NhbCJ9.nuOWL9FrfOWKX-NaCqK1ArBJxgkJD-FvzBVuuYE8z5-BOovogApIS6K39fmgn6yDuBEx14w5SOlOMiEkzE7FlieHYVwTaznEwU4EXT-BNoyBvEHvX7JzeFXM8OhHz7peFvyoeiZeRrtuDqUgEZxxAoCr715KQ3DG9L8J9qYp_710ow3eVA-a7aQ3G_j-n66jwvI21Ydchq1KZzxHbPI6xRBoF1PLe3gvFfHT6aVOoZOxSzaAwc4S41X9Ee49P3TWstC7vMu66HfwIxQ_ns9OhDq6R0Wg8wIX_XjySEEdP3MyRsZPSGCcBT9mQCGqlihTyWZhMmVeS5tSSc1OSluaxg",
  "not-before-policy": 0,
  "session_state": "7838715b-0cfa-4ffe-8dcf-6466b70dcbdd",
  "scope": "openid email profile"
}
```

Корисне навантаження access token:

```json
{
  "preferred_username": "user1",
  "azp": "swagger-app",
  "scope": "openid email profile",
  "realm_access": {
    "roles": [
      "offline_access",
      "uma_authorization",
      "app-user",
      "default-roles-yevhenii"
    ]
  },
  "resource_access": {
    "nest-app": {
      "roles": [
        "user"
      ]
    },
    "account": {
      "roles": [
        "manage-account",
        "manage-account-links",
        "view-profile"
      ]
    }
  }
}
```

UserInfo тим самим токеном, `200`:

```json
{
  "sub": "24f77641-9a62-49f0-99d9-935d7d1d5b3c",
  "email_verified": true,
  "name": "User One",
  "preferred_username": "user1",
  "given_name": "User",
  "family_name": "One",
  "email": "user1@lab.local"
}
```

У Swagger UI цей потік проходить кнопкою Authorize блоку `authorizationCode`. Скріншот: [`21-swagger-auth-code.png`](screenshots/21-swagger-auth-code.png).

## Implicit Flow

Токен повертається одразу у фрагменті redirect URI. Token endpoint не викликається.

```http
GET /realms/yevhenii/protocol/openid-connect/auth?client_id=swagger-app&redirect_uri=http%3A%2F%2Flocalhost%3A8081%2Foauth2-redirect.html&response_type=token&scope=openid%20profile%20email&state=lab4 HTTP/1.1
Host: localhost:8080
```

Відповідь `302`, фрагмент Location:

```text
http://localhost:8081/oauth2-redirect.html#token_type=Bearer&expires_in=900&scope=undefined&session_state=d5b7e1aa-d483-4dc0-a838-98666be2f88f&state=lab4&access_token=<access_token нижче>
```

Параметри фрагмента:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQ4MDQsImlhdCI6MTc5Njc4MzkwNCwiYXV0aF90aW1lIjoxNzk2NzgzOTA0LCJqdGkiOiI1ZjFjZDg3ZC1kM2Y2LTQ2NzMtODQ2Zi04YzIyOWY2NjY0NWQiLCJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwODAvcmVhbG1zL3lldmhlbmlpIiwiYXVkIjpbIm5lc3QtYXBwIiwiYWNjb3VudCJdLCJzdWIiOiIyNGY3NzY0MS05YTYyLTQ5ZjAtOTlkOS05MzVkN2QxZDViM2MiLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJzd2FnZ2VyLWFwcCIsInNlc3Npb25fc3RhdGUiOiJkNWI3ZTFhYS1kNDgzLTRkYzAtYTgzOC05ODY2NmJlMmY4OGYiLCJhY3IiOiIxIiwiYWxsb3dlZC1vcmlnaW5zIjpbImh0dHA6Ly9sb2NhbGhvc3Q6ODA4MSJdLCJyZWFsbV9hY2Nlc3MiOnsicm9sZXMiOlsib2ZmbGluZV9hY2Nlc3MiLCJ1bWFfYXV0aG9yaXphdGlvbiIsImFwcC11c2VyIiwiZGVmYXVsdC1yb2xlcy15ZXZoZW5paSJdfSwicmVzb3VyY2VfYWNjZXNzIjp7Im5lc3QtYXBwIjp7InJvbGVzIjpbInVzZXIiXX0sImFjY291bnQiOnsicm9sZXMiOlsibWFuYWdlLWFjY291bnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoib3BlbmlkIGVtYWlsIHByb2ZpbGUiLCJzaWQiOiJkNWI3ZTFhYS1kNDgzLTRkYzAtYTgzOC05ODY2NmJlMmY4OGYiLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwibmFtZSI6IlVzZXIgT25lIiwicHJlZmVycmVkX3VzZXJuYW1lIjoidXNlcjEiLCJnaXZlbl9uYW1lIjoiVXNlciIsImZhbWlseV9uYW1lIjoiT25lIiwiZW1haWwiOiJ1c2VyMUBsYWIubG9jYWwifQ.SNA6QvqeuH1HEWX0Qdsvt_yF76witIM06Ctp2KCx_MaZh_tri4SuK9SlhjWd4KgLPAX0nHYBq5dfXZPgMU0xV37AQ2RCQt1M84IgqRc6Vjb_2YJcL7RXPCeImEtcoRN3u4zGqEGYckkEmhdD0eTbTAKqZGjJ_dFHAmtfy2O4vgti1YwHuFlQ5Dh_uWWDwwnxmwA_mu9RI-UPvQYspHRR1tghvSDRnhbUepflKuhaDYniNc48IvotlETZYC2YEgEX5SLERve1QTrA5WSCjSQ2TAUmPoAcIT0dLlaOZ9OHmOvkDPJKqH5m9lBreyWXFIEK1pyd897zRU7vCXEZUKsVNg",
  "expires_in": "900",
  "token_type": "Bearer",
  "session_state": "d5b7e1aa-d483-4dc0-a838-98666be2f88f",
  "state": "lab4"
}
```

Claims:

```json
{
  "preferred_username": "user1",
  "azp": "swagger-app",
  "scope": "openid email profile",
  "realm_access": {
    "roles": [
      "offline_access",
      "uma_authorization",
      "app-user",
      "default-roles-yevhenii"
    ]
  },
  "resource_access": {
    "nest-app": {
      "roles": [
        "user"
      ]
    },
    "account": {
      "roles": [
        "manage-account",
        "manage-account-links",
        "view-profile"
      ]
    }
  }
}
```

UserInfo, `200`:

```json
{
  "sub": "24f77641-9a62-49f0-99d9-935d7d1d5b3c",
  "email_verified": true,
  "name": "User One",
  "preferred_username": "user1",
  "given_name": "User",
  "family_name": "One",
  "email": "user1@lab.local"
}
```

У Swagger UI блок `implicit` після логіну показує Authorized. Скріншот: [`23-swagger-implicit.png`](screenshots/23-swagger-implicit.png).

## Password Credentials Flow

Клієнт `swagger-app` надсилає логін і пароль на token endpoint (`direct access grants`).

```http
POST /realms/yevhenii/protocol/openid-connect/token HTTP/1.1
Host: localhost:8080
Content-Type: application/x-www-form-urlencoded

grant_type=password&client_id=swagger-app&username=user1&password=password&scope=openid%20profile%20email
```

Відповідь `200` для `user1`:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQyMDQsImlhdCI6MTc5Njc4MzkwNCwianRpIjoiYjE4YjFlNWYtZTllMC00ZWY3LTlmNzYtMmMyYmEwY2NiMGIwIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3JlYWxtcy95ZXZoZW5paSIsImF1ZCI6WyJuZXN0LWFwcCIsImFjY291bnQiXSwic3ViIjoiMjRmNzc2NDEtOWE2Mi00OWYwLTk5ZDktOTM1ZDdkMWQ1YjNjIiwidHlwIjoiQmVhcmVyIiwiYXpwIjoic3dhZ2dlci1hcHAiLCJzZXNzaW9uX3N0YXRlIjoiYzE5MTc5YTQtNDJiNS00Y2UzLThmOGItZmRhNWNlZjA4YTA1IiwiYWNyIjoiMSIsImFsbG93ZWQtb3JpZ2lucyI6WyJodHRwOi8vbG9jYWxob3N0OjgwODEiXSwicmVhbG1fYWNjZXNzIjp7InJvbGVzIjpbIm9mZmxpbmVfYWNjZXNzIiwidW1hX2F1dGhvcml6YXRpb24iLCJhcHAtdXNlciIsImRlZmF1bHQtcm9sZXMteWV2aGVuaWkiXX0sInJlc291cmNlX2FjY2VzcyI6eyJuZXN0LWFwcCI6eyJyb2xlcyI6WyJ1c2VyIl19LCJhY2NvdW50Ijp7InJvbGVzIjpbIm1hbmFnZS1hY2NvdW50IiwibWFuYWdlLWFjY291bnQtbGlua3MiLCJ2aWV3LXByb2ZpbGUiXX19LCJzY29wZSI6Im9wZW5pZCBlbWFpbCBwcm9maWxlIiwic2lkIjoiYzE5MTc5YTQtNDJiNS00Y2UzLThmOGItZmRhNWNlZjA4YTA1IiwiZW1haWxfdmVyaWZpZWQiOnRydWUsIm5hbWUiOiJVc2VyIE9uZSIsInByZWZlcnJlZF91c2VybmFtZSI6InVzZXIxIiwiZ2l2ZW5fbmFtZSI6IlVzZXIiLCJmYW1pbHlfbmFtZSI6Ik9uZSIsImVtYWlsIjoidXNlcjFAbGFiLmxvY2FsIn0.X-ChiEI0E6pwNY3exWgAChN8-Q3jZsFZmyNwwDzmU3fo8eHF6MkKp2oE0aBz_jNb8_0QZNrAcjeq-iuD-4_pdieg9T6cn--vj58C_KxDPJie_DBPL8Gx_MUiBNHI0Z9rS05bgcQAY6iFpfcc8WDaN15rYtwrY5HUowPL5WaBbbtCrNPjIw_5VsvKHO8dXGqVqjuMs6hJvI4bolWHGxImilikTn5Glfn6IbRLGtylrQhcP-jTxTwB19Q2hjkyVrCpaRIj0uazvhmXq1sA6PnU6so2Yvf4o8vY-r19jbOGgFt-Gcr93i54Vt4BhhE-JVsfGxxhtbMYEoSUzUFJDrovMg",
  "expires_in": 300,
  "refresh_expires_in": 1800,
  "refresh_token": "eyJhbGciOiJIUzUxMiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICIzYjJlZGYyZC0yMjA2LTRkNDAtOWFhZS1hNThiZjk5NDg1MjIifQ.eyJleHAiOjE3OTY3ODU3MDQsImlhdCI6MTc5Njc4MzkwNCwianRpIjoiNDhhZjdmMmYtODExYS00MTQwLWIwMjEtNjdmNGQxNThhOWY2IiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3JlYWxtcy95ZXZoZW5paSIsImF1ZCI6Imh0dHA6Ly9sb2NhbGhvc3Q6ODA4MC9yZWFsbXMveWV2aGVuaWkiLCJzdWIiOiIyNGY3NzY0MS05YTYyLTQ5ZjAtOTlkOS05MzVkN2QxZDViM2MiLCJ0eXAiOiJSZWZyZXNoIiwiYXpwIjoic3dhZ2dlci1hcHAiLCJzZXNzaW9uX3N0YXRlIjoiYzE5MTc5YTQtNDJiNS00Y2UzLThmOGItZmRhNWNlZjA4YTA1Iiwic2NvcGUiOiJvcGVuaWQgZW1haWwgcHJvZmlsZSIsInNpZCI6ImMxOTE3OWE0LTQyYjUtNGNlMy04ZjhiLWZkYTVjZWYwOGEwNSJ9.QcVIojiHkTqenRMvoAs6OlRfUBGhvuenyj_oMyCMWEiw68joyNFTEUvftJKcjWJYqnMfNzjrEAoKNPwVCeknBg",
  "token_type": "Bearer",
  "id_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQyMDQsImlhdCI6MTc5Njc4MzkwNCwiYXV0aF90aW1lIjowLCJqdGkiOiJkNmYxNjNjZi1lZjkyLTQ2MGYtYWFjYy0wNmZjYThmZGFiMDMiLCJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwODAvcmVhbG1zL3lldmhlbmlpIiwiYXVkIjoic3dhZ2dlci1hcHAiLCJzdWIiOiIyNGY3NzY0MS05YTYyLTQ5ZjAtOTlkOS05MzVkN2QxZDViM2MiLCJ0eXAiOiJJRCIsImF6cCI6InN3YWdnZXItYXBwIiwic2Vzc2lvbl9zdGF0ZSI6ImMxOTE3OWE0LTQyYjUtNGNlMy04ZjhiLWZkYTVjZWYwOGEwNSIsImF0X2hhc2giOiJRMTdaeDZSXzg1Mm1fcVB1OGZNTWdnIiwiYWNyIjoiMSIsInNpZCI6ImMxOTE3OWE0LTQyYjUtNGNlMy04ZjhiLWZkYTVjZWYwOGEwNSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiVXNlciBPbmUiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJ1c2VyMSIsImdpdmVuX25hbWUiOiJVc2VyIiwiZmFtaWx5X25hbWUiOiJPbmUiLCJlbWFpbCI6InVzZXIxQGxhYi5sb2NhbCJ9.OAsHo8hndsIRki6m-4KO4M4qinAf1OAKyPSbN9mBHtmcxdFbj-OoBysim5pdXx8cYUx0WbswE4zFYv9DjC6RQnVkcHRnpBQNGSscYt0l83mPAQUvJ_TgOJSsfHiE53Jdzr0bGRwQCTxSBar6AOqHEdbF2nkussTIPj-3HS7JtK4u51vipPJ3YsLJcBypS9oOjKgvJ8CX6VW3JPtmeBXakwdvPzEh0iriEDUT2oPxMhCMgjsCxR2RsYtKYtKl-E2PBbkrPp-AA-76GNdNd6njSnaKXylOvIB1jnLrlnLHPpB5EG9Sn7GozZSlpodnmyHrwyA_TRGLDAVjctVD3OWBSA",
  "not-before-policy": 0,
  "session_state": "c19179a4-42b5-4ce3-8f8b-fda5cef08a05",
  "scope": "openid email profile"
}
```

Claims `user1`: роль realm `app-user`, роль клієнта `nest-app` — `user`.

```json
{
  "preferred_username": "user1",
  "azp": "swagger-app",
  "scope": "openid email profile",
  "realm_access": {
    "roles": [
      "offline_access",
      "uma_authorization",
      "app-user",
      "default-roles-yevhenii"
    ]
  },
  "resource_access": {
    "nest-app": {
      "roles": [
        "user"
      ]
    },
    "account": {
      "roles": [
        "manage-account",
        "manage-account-links",
        "view-profile"
      ]
    }
  }
}
```

Той самий запит для `user2` дає `app-admin` і клієнтську роль `admin`:

```json
{
  "preferred_username": "user2",
  "azp": "swagger-app",
  "scope": "openid email profile",
  "realm_access": {
    "roles": [
      "offline_access",
      "app-admin",
      "uma_authorization",
      "default-roles-yevhenii"
    ]
  },
  "resource_access": {
    "nest-app": {
      "roles": [
        "admin"
      ]
    },
    "account": {
      "roles": [
        "manage-account",
        "manage-account-links",
        "view-profile"
      ]
    }
  }
}
```

Для `user3` у токені обидві realm-ролі і обидві клієнтські ролі:

```json
{
  "preferred_username": "user3",
  "azp": "swagger-app",
  "scope": "openid email profile",
  "realm_access": {
    "roles": [
      "offline_access",
      "app-admin",
      "uma_authorization",
      "app-user",
      "default-roles-yevhenii"
    ]
  },
  "resource_access": {
    "nest-app": {
      "roles": [
        "admin",
        "user"
      ]
    },
    "account": {
      "roles": [
        "manage-account",
        "manage-account-links",
        "view-profile"
      ]
    }
  }
}
```

UserInfo токеном `user1`, `200`:

```json
{
  "sub": "24f77641-9a62-49f0-99d9-935d7d1d5b3c",
  "email_verified": true,
  "name": "User One",
  "preferred_username": "user1",
  "given_name": "User",
  "family_name": "One",
  "email": "user1@lab.local"
}
```

У Swagger той самий потік дає блок `password`. Скріншот: [`18-swagger-password-authorized.png`](screenshots/18-swagger-password-authorized.png).

## Client Credentials Flow

Сервіс підтверджує себе секретом. Користувача немає, токен належить `service-account-service-app`.

```http
POST /realms/yevhenii/protocol/openid-connect/token HTTP/1.1
Host: localhost:8080
Content-Type: application/x-www-form-urlencoded

grant_type=client_credentials&client_id=service-app&client_secret=service-app-secret&scope=openid%20profile%20email
```

Відповідь `200`:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQyMDUsImlhdCI6MTc5Njc4MzkwNSwianRpIjoiZDUxZGU5YTUtZTVhZi00NGQ0LTkyMzQtOWZkMTQ3ZDBlZjViIiwiaXNzIjoiaHR0cDovL2xvY2FsaG9zdDo4MDgwL3JlYWxtcy95ZXZoZW5paSIsImF1ZCI6ImFjY291bnQiLCJzdWIiOiI0NGZiYmZjNS04NzIzLTRkNzctOGVhZS0yYzY2N2RiZTMzOTciLCJ0eXAiOiJCZWFyZXIiLCJhenAiOiJzZXJ2aWNlLWFwcCIsImFjciI6IjEiLCJhbGxvd2VkLW9yaWdpbnMiOlsiaHR0cDovL2xvY2FsaG9zdDo4MDgxIl0sInJlYWxtX2FjY2VzcyI6eyJyb2xlcyI6WyJvZmZsaW5lX2FjY2VzcyIsInVtYV9hdXRob3JpemF0aW9uIiwiZGVmYXVsdC1yb2xlcy15ZXZoZW5paSJdfSwicmVzb3VyY2VfYWNjZXNzIjp7ImFjY291bnQiOnsicm9sZXMiOlsibWFuYWdlLWFjY291bnQiLCJtYW5hZ2UtYWNjb3VudC1saW5rcyIsInZpZXctcHJvZmlsZSJdfX0sInNjb3BlIjoib3BlbmlkIGVtYWlsIHByb2ZpbGUiLCJlbWFpbF92ZXJpZmllZCI6ZmFsc2UsImNsaWVudEhvc3QiOiIxNzIuMjEuMC4xIiwicHJlZmVycmVkX3VzZXJuYW1lIjoic2VydmljZS1hY2NvdW50LXNlcnZpY2UtYXBwIiwiY2xpZW50QWRkcmVzcyI6IjE3Mi4yMS4wLjEiLCJjbGllbnRfaWQiOiJzZXJ2aWNlLWFwcCJ9.mGHPG8Jll7JDuXK76VX6oeal14g1u8C5Grfu3fExOucsoIPQqoux7Vq2wj4o1M64Wx6_LRxNIHBbDlzgErMbtfXFFO4cNdH6tIOsm4EXy157NZk0reu5Bzsiyx7F0kywLCm2YTuvfk2jWiIE6BmCMHjxMdy6VipREVQNaYnbOhguJUCIKoplkuF3JezPgQn9-3stPHvnxyDouCRi3tlt7TBOMqIjCO57iY7lQJFUvkrDkXZfLR8K3hwfyXRPFJGSoMXNk6cNiznO94wGGnRZcuw-NOcBTinTPfyDlQhYXSVu2jRAnLDYB74yeWaBZdONmAHKxeU_KePIMl3K3LTZww",
  "expires_in": 300,
  "refresh_expires_in": 0,
  "token_type": "Bearer",
  "id_token": "eyJhbGciOiJSUzI1NiIsInR5cCIgOiAiSldUIiwia2lkIiA6ICJqRk90UmN3cFdOMml0aTRFM3hSalM5SXlCaEhVOE9ZbHpHbTk2dWVlUU5vIn0.eyJleHAiOjE3OTY3ODQyMDUsImlhdCI6MTc5Njc4MzkwNSwiYXV0aF90aW1lIjowLCJqdGkiOiJiMWZjNGIxOC1iNjIwLTRmN2YtYTJkZC0wNzk0NmE5ODc2OWEiLCJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwODAvcmVhbG1zL3lldmhlbmlpIiwiYXVkIjoic2VydmljZS1hcHAiLCJzdWIiOiI0NGZiYmZjNS04NzIzLTRkNzctOGVhZS0yYzY2N2RiZTMzOTciLCJ0eXAiOiJJRCIsImF6cCI6InNlcnZpY2UtYXBwIiwiYXRfaGFzaCI6InNQdmc3UXdpc2QxQUo2bnd2M2d2dnciLCJhY3IiOiIxIiwiZW1haWxfdmVyaWZpZWQiOmZhbHNlLCJjbGllbnRIb3N0IjoiMTcyLjIxLjAuMSIsInByZWZlcnJlZF91c2VybmFtZSI6InNlcnZpY2UtYWNjb3VudC1zZXJ2aWNlLWFwcCIsImNsaWVudEFkZHJlc3MiOiIxNzIuMjEuMC4xIiwiY2xpZW50X2lkIjoic2VydmljZS1hcHAifQ.P-NHk3MGJkAEif0eyr-dspfBAYVI328CZtqUfLBo71W-SLsmS-855_S31R8fw5X-ua3Wl1ZlYEZTGPAtKkX8j0BMC0U8qrmhknXL1kHrPZelsMiDNRrjpsr7w3ZuAmBfS6L6vyU8CNZQyEeIep-N0lNjohIO4ElmCjzxrkgAWsse2yHjRkvlJx7eiN52OMTMX68UsODIxtJvpMPMZMABXjdTxzZXfPo6TsA-WrQ9hFRsli5eHHBss102EiTKmCbKd9eVvrdcRA5OC7GFDohVYrFkzCk53l9RU5GUVISNYFdo6CuTLEqTQPG092mA6WXtlSl6E9cTAtFO-11q7HE0cg",
  "not-before-policy": 0,
  "scope": "openid email profile"
}
```

Claims:

```json
{
  "preferred_username": "service-account-service-app",
  "azp": "service-app",
  "scope": "openid email profile",
  "realm_access": {
    "roles": [
      "offline_access",
      "uma_authorization",
      "default-roles-yevhenii"
    ]
  },
  "resource_access": {
    "account": {
      "roles": [
        "manage-account",
        "manage-account-links",
        "view-profile"
      ]
    }
  }
}
```

UserInfo, `200`:

```json
{
  "sub": "44fbbfc5-8723-4d77-8eae-2c667dbe3397",
  "email_verified": false,
  "preferred_username": "service-account-service-app"
}
```

Скріншот Authorize у Swagger: [`19-swagger-client-credentials.png`](screenshots/19-swagger-client-credentials.png).

## Виклик із OpenAPI-клієнта

Після Authorize (потік password, користувач `user1`) кнопка Execute на `GET /realms/yevhenii/protocol/openid-connect/userinfo` повертає профіль. Скріншот відповіді: [`22-swagger-userinfo.png`](screenshots/22-swagger-userinfo.png).

## Скріншоти налаштування

- [Вхід в адмінку](screenshots/01-keycloak-login.png)
- [Realm yevhenii](screenshots/02-realm-settings.png)
- [Клієнти](screenshots/03-clients.png)
- [nest-app](screenshots/04-client-nest-app.png)
- [swagger-app: redirect і web origins](screenshots/05-client-swagger-app.png)
- [swagger-app: standard, implicit, password](screenshots/05-client-swagger-flows.png)
- [service-app](screenshots/06-client-service-app.png)
- [Секрет service-app](screenshots/07-client-service-secret.png)
- [Клієнтські ролі nest-app](screenshots/08-client-roles.png)
- [Ролі realm, composite](screenshots/09-realm-roles.png)
- [Складена роль app-admin](screenshots/10-composite-associated.png)
- [Групи](screenshots/11-groups.png)
- [Користувачі](screenshots/12-users.png)
- [Ролі user1](screenshots/13-user1-roles.png)
- [Ролі user2](screenshots/14-user2-roles.png)
- [Ролі user3](screenshots/15-user3-roles.png)
- [Групи user3](screenshots/15-user3-groups.png)
- [Swagger UI](screenshots/16-swagger.png)
- [Authorize: Authorization Code](screenshots/17-flow-auth-code.png)
- [Authorize: Implicit](screenshots/17-flow-implicit.png)
- [Authorize: Password](screenshots/17-flow-password.png)
- [Authorize: Client Credentials](screenshots/17-flow-client.png)
- [Password, токен отримано](screenshots/18-swagger-password-authorized.png)
- [Client Credentials, токен отримано](screenshots/19-swagger-client-credentials.png)
- [Логін Authorization Code](screenshots/20-auth-code-login.png)
- [Authorization Code, токен отримано](screenshots/21-swagger-auth-code.png)
- [Implicit, токен отримано](screenshots/23-swagger-implicit.png)
- [UserInfo у Swagger](screenshots/22-swagger-userinfo.png)
