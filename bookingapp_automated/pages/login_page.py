"""Interactions with BookNest's sign-in screen."""

from playwright.sync_api import Page


class LoginPage:
    def __init__(self, page: Page) -> None:
        self.page = page
        self.sign_in_link = page.get_by_role("banner").get_by_role(
        "link", name="Sign in", exact=True
        )
        self.email_input = page.get_by_label("Email address")
        self.password_input = page.get_by_label("Password", exact=True)
        self.submit_button = page.get_by_role("button", name="Sign in to BookNest")

    def open_from_home(self) -> None:
        """Open the sign-in form through the public home page navigation."""
        self.sign_in_link.click()

    def sign_in(self, email: str, password: str) -> None:
        """Submit the email and password fields on the sign-in form."""
        self.email_input.fill(email)
        self.password_input.fill(password)
        self.submit_button.click()
