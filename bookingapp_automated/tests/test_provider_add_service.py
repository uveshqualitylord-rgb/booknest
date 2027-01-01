from uuid import uuid4

from playwright.sync_api import Page, expect

from config.settings import BASE_URL, credentials_for
from pages.login_page import LoginPage
from pages.provider_services_page import ProviderServicesPage


def test_provider_can_add_a_service(page: Page) -> None:
    """A provider can publish a service with the first category and chosen details."""
    account = credentials_for("provider")
    login_page = LoginPage(page)

    page.goto(BASE_URL)
    login_page.open_from_home()
    expect(page).to_have_url(f"{BASE_URL}/sign-up-login-screen")
    login_page.sign_in(account.email, account.password)
    expect(page).to_have_url(f"{BASE_URL}/provider-dashboard")

    service_title = f"QA Service {uuid4().hex[:8]}"
    service_price = 60
    service_duration_minutes = 60
    service_description = "A short description for this automated QA service."

    services_page = ProviderServicesPage(page)
    services_page.open()
    services_page.add_service(
        title=service_title,
        price=service_price,
        duration_minutes=service_duration_minutes,
        description=service_description,
    )

    expect(page.get_by_text(service_title, exact=True)).to_be_visible()
