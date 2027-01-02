from uuid import uuid4

from playwright.sync_api import Browser, Page, expect

from config.settings import BASE_URL, credentials_for
from pages.customer_discovery_page import CustomerDiscoveryPage
from pages.login_page import LoginPage
from pages.provider_services_page import ProviderServicesPage
from pages.service_details_page import ServiceDetailsPage


def test_provider_service_reaches_stripe_checkout(
    browser: Browser, page: Page
) -> None:
    """Create a service, select a customer slot, and reach Stripe Checkout."""
    provider_account = credentials_for("provider")
    provider_login = LoginPage(page)

    page.goto(BASE_URL)
    provider_login.open_from_home()
    expect(page).to_have_url(f"{BASE_URL}/sign-up-login-screen")
    provider_login.sign_in(provider_account.email, provider_account.password)
    expect(page).to_have_url(f"{BASE_URL}/provider-dashboard")

    service_title = f"QA Service {uuid4().hex[:8]}"
    services_page = ProviderServicesPage(page)
    services_page.open()
    services_page.add_service(
        title=service_title,
        price=60,
        duration_minutes=60,
        description="A short description for this automated QA service.",
    )
    expect(page.get_by_text(service_title, exact=True)).to_be_visible()

    customer_context = browser.new_context()
    try:
        customer_page = customer_context.new_page()
        customer_account = credentials_for("customer")
        customer_login = LoginPage(customer_page)

        customer_page.goto(BASE_URL)
        customer_login.open_from_home()
        expect(customer_page).to_have_url(f"{BASE_URL}/sign-up-login-screen")
        customer_login.sign_in(customer_account.email, customer_account.password)
        expect(customer_page).to_have_url(f"{BASE_URL}/customer-dashboard")

        discovery_page = CustomerDiscoveryPage(customer_page)
        discovery_page.open_from_dashboard()
        discovery_page.open_service(service_title)

        service_details_page = ServiceDetailsPage(customer_page)
        selected_date, selected_time = service_details_page.select_first_available_slot()
        assert selected_date
        assert selected_time
        service_details_page.confirm_booking_and_open_stripe_checkout()
    finally:
        customer_context.close()
