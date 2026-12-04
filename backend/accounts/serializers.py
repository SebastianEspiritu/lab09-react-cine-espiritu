from django.contrib.auth import get_user_model
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


class UserSerializer(serializers.ModelSerializer):
    """The identity the client keeps: who is logged in and what they may do."""

    full_name = serializers.SerializerMethodField()

    class Meta:
        model = get_user_model()
        fields = ['id', 'username', 'first_name', 'last_name', 'full_name', 'email', 'is_staff']
        read_only_fields = fields

    def get_full_name(self, user):
        return user.get_full_name() or user.username


class LoginSerializer(TokenObtainPairSerializer):
    """
    Credentials (username + password) checked by Django's authenticate().
    Answers the JWT pair and the identity, so the client doesn't need a second
    request to know who logged in.
    """

    def validate(self, attrs):
        data = super().validate(attrs)  # → {'refresh': '…', 'access': '…'}
        data['user'] = UserSerializer(self.user).data
        return data


class LogoutSerializer(serializers.Serializer):
    refresh = serializers.CharField()
