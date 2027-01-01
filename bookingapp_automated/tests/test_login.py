"""Role-based login checks for the BookNest QA environment."""

import pytest
from playwright.sync_api import Page, expect

from config.settings import BASE_URL, credentials_for
from pages.login_page import LoginPage


ROLE_DASHBOARDS = {
    "admin": "/admin-dashboard",
    "customer": "/customer-dashboard",
    "provider": "/provider-dashboard",
}


@pytest.mark.parametrize("role, dashboard_path", ROLE_DASHBOARDS.items())
def test_user_can_sign_in_and_reach_their_role_dashboard(
    page: Page, role: str, dashboard_path: str
) -> None:
    """A valid account should be authenticated and routed by its role."""
    account = credentials_for(role)
    login_page = LoginPage(page)

    page.goto(BASE_URL)
    login_page.open_from_home()
    expect(page).to_have_url(f"{BASE_URL}/sign-up-login-screen")

    login_page.sign_in(account.email, account.password)

    expect(page).to_have_url(f"{BASE_URL}{dashboard_path}")
