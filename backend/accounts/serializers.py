
from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Profile


# Student Registration
class RegisterSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(max_length=150, write_only=True)
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )
    confirm_password = serializers.CharField(write_only=True)

    college = serializers.CharField(max_length=150, write_only=True)
    department = serializers.CharField(max_length=100, write_only=True)
    year_of_study = serializers.IntegerField(
        min_value=1, max_value=6, write_only=True
    )
    city = serializers.CharField(max_length=100, write_only=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'full_name',
            'password',
            'confirm_password',
            'college',
            'department',
            'year_of_study',
            'city'
        ]

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def validate(self, data):
        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })
        return data

    @transaction.atomic
    def create(self, validated_data):
        validated_data.pop('confirm_password')

        full_name = validated_data.pop('full_name')
        college = validated_data.pop('college')
        department = validated_data.pop('department')
        year_of_study = validated_data.pop('year_of_study')
        city = validated_data.pop('city')
        password = validated_data.pop('password')

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        user.first_name = full_name
        user.save(update_fields=['first_name'])

        Profile.objects.create(
            user=user,
            college=college,
            department=department,
            year_of_study=year_of_study,
            city=city
        )

        return user


# Student Login
class LoginSerializer(TokenObtainPairSerializer):

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['email'] = user.email
        return token


# Student Profile
class ProfileSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    full_name = serializers.CharField(
        source='user.first_name',
        read_only=True
    )

    email = serializers.EmailField(
        source='user.email',
        read_only=True
    )

    class Meta:
        model = Profile
        fields = [
            'username',
            'full_name',
            'email',
            'college',
            'department',
            'year_of_study',
            'city',
            'phone'
        ]
        read_only_fields = ['username', 'full_name', 'email']
