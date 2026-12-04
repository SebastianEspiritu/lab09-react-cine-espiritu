from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    """The identity the client keeps: who is logged in and what they may do."""

    full_name = serializers.SerializerMethodField()

    class Meta:
        model = get_user_model()
        fields = ['id', 'username', 'first_name', 'last_name', 'full_name', 'email', 'is_staff']
        read_only_fields = fields

    def get_full_name(self, user):
        return user.get_full_name() or user.username


class CredentialsSerializer(serializers.Serializer):
    """Username and password, checked against Django's authentication system."""

    username = serializers.CharField(max_length=150, trim_whitespace=True)
    password = serializers.CharField(max_length=128, trim_whitespace=False, style={'input_type': 'password'})

    def validate(self, attrs):
        user = authenticate(
            request=self.context.get('request'),
            username=attrs['username'],
            password=attrs['password'],
        )
        # authenticate() also returns None for inactive users.
        if user is None:
            raise serializers.ValidationError('Invalid username or password.', code='authorization')
        attrs['user'] = user
        return attrs
