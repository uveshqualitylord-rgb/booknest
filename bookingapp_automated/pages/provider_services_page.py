"""Provider service list and create-service form interactions."""

import re

from playwright.sync_api import Page, expect


class ProviderServicesPage:
    def __init__(self, page: Page) -> None:
        self.page = page
        self.my_services_link = page.get_by_role("link", name="My services", exact=True)
        self.add_service_button = page.get_by_role("button", name="Add service", exact=True)
        self.service_title_input = page.locator("#svc-title")
        self.category_select = page.locator("#svc-cat")
        self.price_input = page.locator("#svc-price")
        self.duration_input = page.locator("#svc-dur")
        self.description_input = page.get_by_role(
            "textbox", name="What is included", exact=True
        )
        self.publish_service_button = page.get_by_role(
            "button", name="Publish service", exact=True
        )

    def open(self) -> None:
        """Navigate from the provider dashboard to My services."""
        self.my_services_link.click()
        expect(self.page).to_have_url(re.compile(r".*/provider-dashboard/services/?$"))

    def add_service(
        self, title: str, price: int, duration_minutes: int, description: str
    ) -> None:
        """Choose the first category, fill the service details, and publish."""
        self.add_service_button.click()
        expect(self.service_title_input).to_be_visible()
        self.service_title_input.fill(title)
        self.category_select.select_option(index=0)
        self.price_input.fill(str(price))
        self.duration_input.fill(str(duration_minutes))
        self.description_input.fill(description)
        self.publish_service_button.click()
