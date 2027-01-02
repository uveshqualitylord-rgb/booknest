"""Read environment-specific settings without storing secrets in code."""

import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


@dataclass(frozen=True)
class UserCredentials:
    email: str
    password: str


BASE_URL = os.getenv("BOOKNEST_BASE_URL", "https://booknestqa.vercel.app").rstrip("/")


def credentials_for(role: str) -> UserCredentials:
    """Return the configured test account for a role or explain what's missing."""
    role_name = role.upper()
    email_variable = f"BOOKNEST_{role_name}_EMAIL"
    password_variable = f"BOOKNEST_{role_name}_PASSWORD"
    email = os.getenv(email_variable, "").strip()
    password = os.getenv(password_variable, "")

    missing = [name for name, value in ((email_variable, email), (password_variable, password)) if not value]
    if missing:
        raise ValueError(
            f"Missing test account setting(s): {', '.join(missing)}. "
            "Copy .env.example to .env and add your QA account values."
        )

    return UserCredentials(email=email, password=password)
