"""Logging configuration."""

import logging
import sys
from pathlib import Path

from src.core.config import settings


class SensitiveQueryFilter(logging.Filter):
    """Remove OAuth code/state query parameters from access logs."""

    def filter(self, record: logging.LogRecord) -> bool:
        args = record.args
        if record.name == "uvicorn.access" and isinstance(args, tuple) and len(args) > 2:
            path = str(args[2])
            if "?" in path and (
                "/auth/google/callback" in path
                or "code=" in path
                or "state=" in path
            ):
                cleaned = path.split("?", 1)[0] + "?<redacted>"
                record.args = (*args[:2], cleaned, *args[3:])
        return True


def setup_logging() -> None:
    """Configure application logging."""
    log_level = getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO)

    # Create logs directory if it doesn't exist
    log_dir = Path("logs")
    log_dir.mkdir(exist_ok=True)

    # Configure logging format
    log_format = "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    date_format = "%Y-%m-%d %H:%M:%S"

    # Console handler
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setLevel(log_level)
    console_handler.setFormatter(logging.Formatter(log_format, date_format))

    # File handler
    file_handler = logging.FileHandler(log_dir / "interviewai.log")
    file_handler.setLevel(log_level)
    file_handler.setFormatter(logging.Formatter(log_format, date_format))

    # Root logger configuration
    root_logger = logging.getLogger()
    root_logger.setLevel(log_level)
    root_logger.addHandler(console_handler)
    root_logger.addHandler(file_handler)

    # Set specific loggers
    logging.getLogger("uvicorn").setLevel(logging.INFO)
    logging.getLogger("uvicorn.access").addFilter(SensitiveQueryFilter())
    logging.getLogger("sqlalchemy.engine").setLevel(
        logging.INFO if settings.ENVIRONMENT == "development" else logging.WARNING
    )
    # Suppress pdfminer warnings (non-critical, occurs with some PDFs)
    logging.getLogger("pdfminer.pdfinterp").setLevel(logging.ERROR)


