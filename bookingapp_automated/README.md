# BookNest Playwright QA Framework

A small Python/pytest/Playwright framework for learning and automating BookNest role journeys.

## Automated flows

### Login

The parametrized login test checks that admin, customer, and provider accounts reach their own dashboards.

### Provider adds a service

The provider service test signs in as the provider, opens **My services**, clicks **Add service**, enters a unique title, chooses the first category option, fills price, duration, and the description, then publishes. It checks that the new title appears in the service list.

Each run creates a uniquely titled QA service. The current flow does not approve, book, or clean up that service.

## Framework map

```text
config/settings.py                 Environment URL and role credentials
pages/login_page.py                Sign-in screen interactions
pages/provider_services_page.py    Provider service list and create form
tests/test_login.py                Role login scenarios
tests/test_provider_add_service.py Provider service creation scenario
```

Page objects contain UI interactions. Tests contain the scenarios, test data, and expected results.

## Local setup

From this directory, create and activate a virtual environment, then install dependencies:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m playwright install chromium
```

Copy `.env.example` to `.env` and add the QA account credentials. `.env` is ignored by Git.

```powershell
Copy-Item .env.example .env
```

Set `BOOKNEST_BASE_URL` if the environment under test differs from `https://booknestqa.vercel.app`.

Run only the provider service flow:

```powershell
python -m pytest tests/test_provider_add_service.py
```

Run the login checks:

```powershell
python -m pytest tests/test_login.py
```

To watch the provider flow in Chromium:

```powershell
python -m pytest tests/test_provider_add_service.py --headed --slowmo 500
```

## Notes

- Never commit `.env` or put account passwords in test code.
- The category is selected by option order: index `0` means the first option in the dropdown.
- These tests make changes in the QA environment. Each created service remains in the provider's list until it is manually paused or removed.

