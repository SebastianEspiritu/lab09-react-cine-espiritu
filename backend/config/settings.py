"""
Django settings for the Cinema Espiritu API (Lab 12).

Secrets and environment-specific values are read from environment variables
(loaded from backend/.env). Nothing sensitive is written in this file.
"""
import os
from datetime import timedelta
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv(BASE_DIR / '.env')


def env_list(name, default=''):
    """Read a comma-separated environment variable as a clean list."""
    raw_value = os.environ.get(name, default)
    return [item.strip() for item in raw_value.split(',') if item.strip()]


def env_int(name, default):
    try:
        return int(os.environ.get(name, default))
    except ValueError as error:
        raise ImproperlyConfigured(f'{name} must be a whole number.') from error


SECRET_KEY = os.environ.get('DJANGO_SECRET_KEY')
if not SECRET_KEY:
    raise ImproperlyConfigured(
        'DJANGO_SECRET_KEY is not set. Copy backend/.env.example to backend/.env.'
    )

DEBUG = os.environ.get('DJANGO_DEBUG', 'False').lower() == 'true'

# Lab 15: the example key is only acceptable on a developer machine.
if not DEBUG and (SECRET_KEY.startswith('change-me') or len(SECRET_KEY) < 40):
    raise ImproperlyConfigured(
        'With DJANGO_DEBUG=False the DJANGO_SECRET_KEY must be a real random value '
        '(50+ characters). Generate one with: python -c "from django.core.management.utils '
        'import get_random_secret_key as k; print(k())"'
    )

ALLOWED_HOSTS = env_list('DJANGO_ALLOWED_HOSTS', '127.0.0.1,localhost')

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    # Third party
    'corsheaders',
    'rest_framework',
    'rest_framework_simplejwt.token_blacklist',  # Lab 15: logout and rotation
    # Local
    'movies',
    'catalog',
    'accounts',
    'orders',
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    # CORS goes right after the security middleware, before anything that
    # can build a response (CommonMiddleware), so every answer gets its headers.
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'config.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'config.wsgi.application'

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'en-us'
TIME_ZONE = 'America/Lima'
USE_I18N = True
USE_TZ = True

STATIC_URL = 'static/'

# Uploaded files (product images). Served by Django only while DEBUG is on.
MEDIA_URL = 'media/'
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# --- CORS -------------------------------------------------------------------
# Only the React dev server origins listed in .env may call the API.
# CORS_ALLOW_ALL_ORIGINS is intentionally left off (no wildcard).
CORS_ALLOWED_ORIGINS = env_list('CORS_ALLOWED_ORIGINS')

# --- Django REST framework --------------------------------------------------
REST_FRAMEWORK = {
    'DEFAULT_RENDERER_CLASSES': [
        'rest_framework.renderers.JSONRenderer',
        'rest_framework.renderers.BrowsableAPIRenderer',
    ],
    # Lab 15: JWT in "Authorization: Bearer <access>". The API no longer accepts
    # session cookies, so it has no CSRF surface.
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    # Closed by default: a view that forgets its permission requires a token.
    # Public resources open themselves explicitly (catalog and movie reads, login).
    'DEFAULT_PERMISSION_CLASSES': ['rest_framework.permissions.IsAuthenticated'],
    # Brute force protection on the login (ScopedRateThrottle in the token view).
    'DEFAULT_THROTTLE_RATES': {
        'login': os.environ.get('LOGIN_THROTTLE_RATE', '5/min'),
    },
}

# --- JWT (djangorestframework-simplejwt) ------------------------------------
SIMPLE_JWT = {
    # Short-lived access token; the client renews it with the refresh token.
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=env_int('JWT_ACCESS_MINUTES', 5)),
    'REFRESH_TOKEN_LIFETIME': timedelta(hours=env_int('JWT_REFRESH_HOURS', 24)),
    # Each refresh returns a new refresh token and blacklists the old one.
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
    'UPDATE_LAST_LOGIN': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'SIGNING_KEY': os.environ.get('JWT_SIGNING_KEY', SECRET_KEY),
}

# --- Uploads -----------------------------------------------------------------
MAX_PRODUCT_IMAGE_MB = env_int('MAX_PRODUCT_IMAGE_MB', 2)

# --- Production hardening (only when DEBUG is off) ---------------------------
if not DEBUG:
    SECURE_CONTENT_TYPE_NOSNIFF = True
    SECURE_REFERRER_POLICY = 'same-origin'
    X_FRAME_OPTIONS = 'DENY'
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_SSL_REDIRECT = os.environ.get('DJANGO_SECURE_SSL_REDIRECT', 'True').lower() == 'true'
    SECURE_HSTS_SECONDS = env_int('DJANGO_HSTS_SECONDS', 0)  # raise it once HTTPS works
    CSRF_TRUSTED_ORIGINS = env_list('CSRF_TRUSTED_ORIGINS')
