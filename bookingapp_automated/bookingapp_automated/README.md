# BookNest Playwright QA Framework

A small Python/pytest/Playwright framework for learning and automating the BookNest login journey for the admin, customer, and provider roles.

## What the first test covers

Each role is reported as a separate pytest case. The test opens the QA home page, follows the **Sign in** link, checks the sign-in page, submits that role's account, and checks the expected dashboard URL.

| Role | Expected dashboard |
| --- | --- |
| Admin | `/admin-dashboard` |
| Customer | `/customer-dashboard` |
| Provider | `/provider-dashboard` |

## Framework map

```text
config/settings.py       Environment URL and role credentials
pages/login_page.py      Reusable sign-in screen interactions
tests/test_login.py      QA scenario and expected outcomes
pytest.ini               Pytest discovery settings
requirements.txt         Python test dependencies
```

The test owns the scenario and its assertions. `LoginPage` owns only interactions with the login screen. This keeps the page object reusable while making each test's expected result visible.

## Local setup

From this directory, create and activate a virtual environment, then install the dependencies:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m playwright install chromium
```

Copy `.env.example` to `.env`, then add the account values for the three QA users. `.env` is ignored by Git.

```powershell
Copy-Item .env.example .env
```

Set `BOOKNEST_BASE_URL` to the environment under test if it differs from the QA site. The default is `https://booknestqa.vercel.app`.

Run the login checks:

```powershell
pytest
```

Run only one role's case:

```powershell
pytest -k admin
pytest -k customer
pytest -k provider
```

## Notes

- Do not commit `.env` or put account passwords in test code.
- If credentials are missing, the corresponding test fails with the names of the missing environment variables.
- These tests use the QA environment and real authentication. Use only the provided QA accounts.
- The framework intentionally starts with Chromium and the login journey. Reporting, CI, additional browsers, and more page objects can be added as learning steps when needed.
