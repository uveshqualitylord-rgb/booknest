"""Customer discovery interactions for published services."""

import re

from playwright.sync_api import Page, expect


class CustomerDiscoveryPage:
    def __init__(self, page: Page) -> None:
        self.page = page
        self.book_another_service_link = page.get_by_role(
            "link", name="Book another service", exact=True
        )

    def open_from_dashboard(self) -> None:
        """Open the public service discovery page from the customer dashboard."""
        self.book_another_service_link.click()
        expect(self.page).to_have_url(re.compile(r".*/service-discovery/?$"))

    def open_service(self, title: str) -> None:
        """Open the service card whose heading exactly matches the created title."""
        service_title = self.page.get_by_role("heading", name=title, exact=True)
        expect(service_title).to_be_visible()
        service_title.click()
        expect(self.page).to_have_url(re.compile(r".*/service-details\?id=.+"))
        expect(
            self.page.get_by_role("heading", name=title, exact=True)
        ).to_be_visible()
