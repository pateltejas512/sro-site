"""Local stand-in for claude-seo's google_auth.py.

The drift scripts need only validate_url() from it. The original also handles
Google logins and API keys, so it was left out of this repo on purpose.
"""
from url_safety import validate_url  # noqa: F401
