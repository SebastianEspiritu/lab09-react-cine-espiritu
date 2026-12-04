from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import CredentialsSerializer, UserSerializer


class LoginView(APIView):
    """
    POST /api/auth/login/ {"username", "password"}
    200 → {"token": "...", "user": {...}}
    400 → a field is missing
    401 → wrong username or password
    """

    permission_classes = [AllowAny]
    authentication_classes = []  # logging in must not depend on an old token

    def post(self, request):
        serializer = CredentialsSerializer(data=request.data, context={'request': request})
        if not serializer.is_valid():
            errors = serializer.errors
            if 'non_field_errors' in errors:
                return Response({'detail': errors['non_field_errors'][0]}, status=status.HTTP_401_UNAUTHORIZED)
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'token': token.key, 'user': UserSerializer(user).data})


class MeView(APIView):
    """GET /api/auth/me/ → the user that owns the token (401 without a valid one)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    """POST /api/auth/logout/ → deletes the token, so it stops working everywhere."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
