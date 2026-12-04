from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import LoginSerializer, LogoutSerializer, UserSerializer


class LoginView(TokenObtainPairView):
    """
    POST /api/auth/token/ {"username", "password"}
    200 → {"access", "refresh", "user"}
    400 → a field is missing
    401 → wrong credentials or inactive user
    429 → too many attempts (LOGIN_THROTTLE_RATE, 5 per minute by default)
    """

    serializer_class = LoginSerializer
    permission_classes = [AllowAny]
    authentication_classes = []  # an old or expired token must not block logging in
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'login'


class RefreshView(TokenRefreshView):
    """
    POST /api/auth/token/refresh/ {"refresh"}
    200 → {"access", "refresh"} (rotation: the old refresh token stops working)
    401 → the refresh token expired, was blacklisted or is invalid
    """

    permission_classes = [AllowAny]
    authentication_classes = []


class MeView(APIView):
    """GET /api/auth/me/ → the user of the access token (401 without a valid one)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    """
    POST /api/auth/logout/ {"refresh"} → 205
    Blacklists the refresh token, so the session can't be renewed anymore.
    The access token still works until it expires (a few minutes).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = RefreshToken(serializer.validated_data['refresh'])
            if str(token.get('user_id')) != str(request.user.pk):
                return Response({'detail': 'This refresh token belongs to another user.'}, status=status.HTTP_400_BAD_REQUEST)
            token.blacklist()
        except TokenError:
            pass  # already expired or blacklisted: the session is closed anyway
        return Response(status=status.HTTP_205_RESET_CONTENT)
