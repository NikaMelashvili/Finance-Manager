# Finance Manager

Track your finances month by month and get an AI-estimated **discretionary budget**: how much you can comfortably spend on non-essentials, given your income, debts, savings, risk appetite and goals.

| Service | Stack | Folder |
|---|---|---|
| Web app | Angular 21, Bootstrap 5, Chart.js, served by nginx | `bankFrontend/` |
| API | Spring Boot 4.2 (Java 21), Spring Security, JPA, MySQL | `bankBackend/` |
| Prediction model | Python, scikit-learn, Flask + gunicorn | `financeModel/` |

```
browser ──► nginx (bank-frontend) ──/api──► Spring Boot (bank-backend) ──► MySQL
                                                     │
                                                     └──► Flask model (finance-model)
```

## Quick start (Docker)

You need Docker with Compose v2.

```bash
cp .env.example .env
# set JWT_SECRET (and change the passwords) in .env:
openssl rand -base64 32

docker compose up -d --build
```

Open **http://localhost:3000**, sign up, add a month or two of data, then run an analysis from the dashboard.
API docs are at http://localhost:8080/swagger-ui.html.

The model is trained on synthetic data while its image builds. Nothing large is stored in git.

> **Upgrading from the old setup?** The old `env/` folder is replaced by `.env`, and the app now connects
> as a dedicated `finance` MySQL user that is only created on a fresh volume. Start clean with
> `docker compose down -v` (this deletes the old database).

## Local development

Run MySQL and the model in Docker, and the API and web app on your machine with live reload:

```bash
docker compose up -d mysql finance-model      # MySQL on :3306, model on :5001 (localhost only)

# API on :8080. Needs Java 21+.
cd bankBackend
DB_USERNAME=finance DB_PASSWORD=<MYSQL_PASSWORD from .env> \
JWT_SECRET=<from .env> MODEL_URL=http://localhost:5001 ./mvnw spring-boot:run

# Web app on :4200, proxying /api to :8080. Needs Node 20.19+, 22.12+ or 24+.
cd bankFrontend && npm install && npm start
```

### Tests

```bash
cd bankBackend && ./mvnw test        # API integration tests (in-memory H2, model mocked)
cd bankFrontend && npm test          # unit tests (Vitest)
cd financeModel && docker build -t finance-model . && \
  docker run --rm -u root finance-model sh -c "pip install -q pytest && python -m pytest -q"
```

## Configuration

| Variable | Used by | Default | Notes |
|---|---|---|---|
| `JWT_SECRET` | API | *(required)* | Base64, ≥ 32 bytes. The API refuses to start without it. |
| `JWT_EXPIRATION` | API | `24h` | Session length (also the cookie lifetime). |
| `DB_URL` / `DB_USERNAME` / `DB_PASSWORD` | API | localhost MySQL | |
| `MODEL_URL` / `MODEL_TIMEOUT` | API | `http://localhost:5001` / `10s` | |
| `COOKIE_SECURE` | API | `false` | Set `true` when served over HTTPS. |
| `CORS_ALLOWED_ORIGINS` | API | `http://localhost:4200` | Only needed if the UI is on a different origin. |
| `MYSQL_ROOT_PASSWORD` / `MYSQL_PASSWORD` | Compose | *(required)* | |
| `APP_PORT` | Compose | `3000` | |

## How it works

**Auth.** Passwords are hashed with BCrypt. Logging in sets an `HttpOnly`, `SameSite=Strict` cookie holding a signed
JWT, so page scripts can never read the token. Every endpoint works on the logged-in user only; there are no user ids or
emails in URLs.

**API** (all under `/api`, errors are RFC 9457 problem-detail JSON):

| Method | Path | |
|---|---|---|
| `POST` | `/auth/register`, `/auth/login`, `/auth/logout` | Profile picture optional (base64; re-encoded server-side as a 256 px PNG) |
| `GET` | `/users/me`, `/users/me/avatar` | |
| `GET` `POST` | `/finance` | List / add a monthly record (one per month) |
| `PUT` `DELETE` | `/finance/{id}` | |
| `POST` | `/analysis` | Run the model over your latest 12 months |
| `GET` | `/analysis/latest` | `204` if none yet |

**Model.** `financeModel/generate_data.py` creates 20,000 synthetic profiles. Their target follows a transparent policy:
a share of disposable income (income − essentials − minimum debt payments) that depends on risk appetite, adjusted for
goals, emergency savings, credit score and retirement, plus noise. `train_model.py` fits a gradient-boosted regressor on it
(R² ≈ 0.98 on held-out data; metrics are written to `model/metrics.json`). `features.py` holds the input validation and
feature engineering shared by training and serving. Because the data is synthetic, treat the output as illustration,
not financial advice.
