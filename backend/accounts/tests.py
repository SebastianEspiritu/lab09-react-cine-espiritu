from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

PASSWORD = 'a-test-only-password-42'
TOKEN_URL = '/api/auth/token/'
REFRESH_URL = '/api/auth/token/refresh/'


class JwtAuthTests(APITestCase):

    def setUp(self):
        cache.clear()  # throttle counters
        self.user = get_user_model().objects.create_user(
            username='client1', password=PASSWORD, first_name='Ana', last_name='Ríos'
        )

    def login(self, password=PASSWORD, username='client1'):
        return self.client.post(TOKEN_URL, {'username': username, 'password': password}, format='json')

    def test_login_returns_access_refresh_and_identity(self):
        response = self.login()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data), {'access', 'refresh', 'user'})
        self.assertEqual(response.data['user']['full_name'], 'Ana Ríos')
        self.assertNotIn('password', response.data['user'])
        access = AccessToken(response.data['access'])
        self.assertEqual(str(access['user_id']), str(self.user.pk))

    def test_access_token_lives_five_minutes(self):
        access = AccessToken(self.login().data['access'])
        self.assertEqual(access['exp'] - access['iat'], 5 * 60)

    def test_wrong_credentials_return_401(self):
        self.assertEqual(self.login(password='nope').status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.login(username='ghost').status_code, status.HTTP_401_UNAUTHORIZED)

    def test_inactive_user_cannot_log_in(self):
        self.user.is_active = False
        self.user.save()
        self.assertEqual(self.login().status_code, status.HTTP_401_UNAUTHORIZED)

    def test_missing_fields_return_400(self):
        response = self.client.post(TOKEN_URL, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', response.data)
        self.assertIn('password', response.data)

    def test_me_with_bearer_token(self):
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.login().data["access"]}')
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'client1')

    def test_old_token_scheme_is_rejected(self):
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {self.login().data["access"]}')
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)

    def test_expired_access_token_returns_401(self):
        token = AccessToken.for_user(self.user)
        token.set_exp(lifetime=-timedelta(seconds=1))
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response.data['code'], 'token_not_valid')

    def test_tampered_token_returns_401(self):
        access = self.login().data['access']
        tampered = access[:-4] + ('AAAA' if not access.endswith('AAAA') else 'BBBB')
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {tampered}')
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_rotates_and_blacklists_the_old_refresh(self):
        refresh = self.login().data['refresh']
        first = self.client.post(REFRESH_URL, {'refresh': refresh}, format='json')
        self.assertEqual(first.status_code, status.HTTP_200_OK)
        self.assertIn('access', first.data)
        self.assertNotEqual(first.data['refresh'], refresh)
        reused = self.client.post(REFRESH_URL, {'refresh': refresh}, format='json')
        self.assertEqual(reused.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_expired_refresh_returns_401(self):
        token = RefreshToken.for_user(self.user)
        token.set_exp(lifetime=-timedelta(seconds=1))
        response = self.client.post(REFRESH_URL, {'refresh': str(token)}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_blacklists_the_refresh_token(self):
        tokens = self.login().data
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {tokens["access"]}')
        response = self.client.post('/api/auth/logout/', {'refresh': tokens['refresh']}, format='json')
        self.assertEqual(response.status_code, status.HTTP_205_RESET_CONTENT)
        self.client.credentials()
        again = self.client.post(REFRESH_URL, {'refresh': tokens['refresh']}, format='json')
        self.assertEqual(again.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_is_throttled_after_five_attempts(self):
        codes = [self.login(password='wrong').status_code for _ in range(6)]
        self.assertEqual(codes[:5], [status.HTTP_401_UNAUTHORIZED] * 5)
        self.assertEqual(codes[5], status.HTTP_429_TOO_MANY_REQUESTS)
