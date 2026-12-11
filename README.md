# Лабораторна робота №4. OAuth 2.0 і Keycloak

**Студент:** Демешко Євгеній

Сервер авторизації Keycloak 24.0.5 і Swagger UI, через який перевіряються чотири потоки OAuth 2.0. Realm `yevhenii` піднімається разом із контейнером.

## Запуск

Потрібен Docker.

```bash
docker compose up -d
```

Після старту:

- адмінка Keycloak: http://localhost:8080 (логін `admin`, пароль `admin`, realm `yevhenii`)
- Swagger UI: http://localhost:8081
- обліковий запис користувача: http://localhost:8080/realms/yevhenii/account

Зупинити: `docker compose down`.

## Що створено в realm yevhenii

| Об'єкт | Значення |
|---|---|
| Клієнт `nest-app` | Bearer-only. Клієнтські ролі `admin` і `user` |
| Клієнт `swagger-app` | Public. Standard flow, Implicit flow, Direct access grants. Redirect `http://localhost:8081/*` |
| Клієнт `service-app` | Confidential, service account. Секрет `service-app-secret` |
| Ролі realm | `app-user` містить роль `nest-app` / `user`. `app-admin` містить `nest-app` / `admin` |
| Групи | `users` (роль `app-user`), `admins` (роль `app-admin`) |
| `user1` | група `users`, роль `app-user`, пароль `password` |
| `user2` | група `admins`, роль `app-admin`, пароль `password` |
| `user3` | обидві групи і обидві ролі, пароль `password` |

Keycloak зберігає ім'я користувача в нижньому регістрі, тому в консолі видно `user1`, `user2`, `user3`. Вхід за `User1` теж проходить.

Повторно зібрати realm через Admin API, якщо імпорт відсутній: `node keycloak/setup.mjs`.

Запити, відповіді й скріншоти: `oauth-test.md` і каталог `screenshots`.
