from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.test import APITestCase

PASSWORD = 'a-test-only-password-42'


class AuthApiTests(APITestCase):

    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username='client1', password=PASSWORD, first_name='Ana', last_name='Ríos'
        )

    def test_login_success_returns_token_and_identity(self):
        response = self.client.post('/api/auth/login/', {'username': 'client1', 'password': PASSWORD}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['token'], Token.objects.get(user=self.user).key)
        self.assertEqual(response.data['user']['username'], 'client1')
        self.assertEqual(response.data['user']['full_name'], 'Ana Ríos')
        self.assertNotIn('password', response.data['user'])

    def test_login_twice_returns_the_same_token(self):
        first = self.client.post('/api/auth/login/', {'username': 'client1', 'password': PASSWORD}, format='json')
        second = self.client.post('/api/auth/login/', {'username': 'client1', 'password': PASSWORD}, format='json')
        self.assertEqual(first.data['token'], second.data['token'])

    def test_wrong_password_returns_401(self):
        response = self.client.post('/api/auth/login/', {'username': 'client1', 'password': 'nope'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(response.data['detail'], 'Invalid username or password.')

    def test_unknown_user_returns_401(self):
        response = self.client.post('/api/auth/login/', {'username': 'ghost', 'password': PASSWORD}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_inactive_user_cannot_log_in(self):
        self.user.is_active = False
        self.user.save()
        response = self.client.post('/api/auth/login/', {'username': 'client1', 'password': PASSWORD}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_missing_fields_return_400(self):
        response = self.client.post('/api/auth/login/', {'username': ''}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', response.data)
        self.assertIn('password', response.data)

    def test_me_requires_token(self):
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)
        token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'client1')

    def test_logout_deletes_the_token(self):
        token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')
        self.assertEqual(self.client.post('/api/auth/logout/').status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Token.objects.filter(user=self.user).exists())
        self.assertEqual(self.client.get('/api/auth/me/').status_code, status.HTTP_401_UNAUTHORIZED)
