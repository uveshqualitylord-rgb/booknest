# BookNest Playwright QA Framework

A small Python/pytest/Playwright framework for learning and automating BookNest role journeys.

## Automated flows

### Login

The parametrized login test checks that admin, customer, and provider accounts reach their own dashboards.

### Provider creates a service, customer reaches Stripe Checkout

The end-to-end test signs in as a provider, creates a uniquely titled service, and checks it appears in **My services**. A separate customer browser context signs in, opens **Book another service**, and opens the card with the matching title.

The customer flow selects the first available date/time, opens **Confirm your appointment**, clicks **Pay $… & book**, and checks that the browser reaches Stripe Checkout. It stops there without entering payment details or submitting a payment.

Each run creates a service and begins an unpaid booking that remains in the QA environment for cleanup.

## Framework map

```text
config/settings.py                 Environment URL and role credentials
pages/login_page.py                Sign-in screen interactions
pages/provider_services_page.py    Provider service list and create form
pages/customer_discovery_page.py   Customer discovery and service card
pages/service_details_page.py      Date/time selection and checkout redirect
 tests/test_login.py                Role login scenarios
 tests/test_provider_add_service.py Provider-to-customer checkout redirect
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

Run the provider-to-Stripe redirect flow:

```powershell
python -m pytest tests/test_provider_add_service.py
```

Run the login checks:

```powershell
python -m pytest tests/test_login.py
```

To watch the provider-to-customer flow in Chromium:

```powershell
python -m pytest tests/test_provider_add_service.py --headed --slowmo 500
```

## Notes

- Never commit `.env` or put account passwords in test code.
- The category is selected by option order: index `0` means the first option in the dropdown.
- These tests make changes in the QA environment. Each created service and unpaid booking remains until manually cleaned up.
.