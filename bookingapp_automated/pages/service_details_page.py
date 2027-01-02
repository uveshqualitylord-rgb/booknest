"""Appointment date, time, and booking confirmation on service details."""

import re

from playwright.sync_api import Page, expect


class ServiceDetailsPage:
    TIME_BUTTON_NAME = re.compile(r"^\d{1,2}:\d{2}\s+[AP]M$", re.IGNORECASE)
    BOOK_BUTTON_NAME = re.compile(r"^Book .+ · .+ at .+$")
    PAY_AND_BOOK_BUTTON_NAME = re.compile(r"^Pay \$[\d,.]+ & book$")
    BLOCKED_TITLES = {
        "this time has passed",
        "provider unavailable",
        "booked",
        "booked / unavailable",
    }

    def __init__(self, page: Page) -> None:
        self.page = page
        self.available_dates = page.get_by_role("listbox", name="Available dates").get_by_role(
            "option"
        )
        self.time_buttons = page.get_by_role("button", name=self.TIME_BUTTON_NAME)
        self.book_button = page.get_by_role("button", name=self.BOOK_BUTTON_NAME)
        self.confirmation_heading = page.get_by_role(
            "heading", name="Confirm your appointment", exact=True
        )
        self.pay_and_book_button = page.get_by_role(
            "button", name=self.PAY_AND_BOOK_BUTTON_NAME
        )

    def select_first_available_slot(self) -> tuple[str, str]:
        """Select the first enabled time across the displayed dates."""
        expect(self.available_dates.first).to_be_visible()

        for date_index in range(self.available_dates.count()):
            date_option = self.available_dates.nth(date_index)
            date_label = " ".join(date_option.inner_text().split())
            date_option.click()
            expect(date_option).to_have_attribute("aria-selected", "true")

            for time_index in range(self.time_buttons.count()):
                time_button = self.time_buttons.nth(time_index)
                title = (time_button.get_attribute("title") or "").strip().casefold()

                if not time_button.is_enabled() or title in self.BLOCKED_TITLES:
                    continue

                time_label = " ".join(time_button.inner_text().split())
                time_button.click()
                expect(time_button).to_have_attribute("aria-pressed", "true")
                return date_label, time_label

        raise AssertionError("No available time slot was found across the displayed dates.")

    def confirm_booking_and_open_stripe_checkout(self) -> None:
        """Open the booking confirmation and continue to Stripe Checkout."""
        expect(self.book_button).to_be_enabled()
        self.book_button.click()
        expect(self.confirmation_heading).to_be_visible()
        expect(self.pay_and_book_button).to_be_enabled()
        self.pay_and_book_button.click()
        self.page.wait_for_url(re.compile(r"^https://checkout\.stripe\.com/.*"))
