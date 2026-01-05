from rest_framework import serializers
from django.utils import timezone
from .models import User
from django.contrib.auth import authenticate
from posts.serializers import PostSerializer

class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    pic = serializers.ImageField(required=False)

    class Meta:
        model = User
        fields = ['full_name', 'email', 'password', 'dob', 'pic']


    def validate_full_name(self, value):
        if not value.strip():
            raise serializers.ValidationError("Full name cannot be empty")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def validate_dob(self, value):
        today = timezone.now().date()
        if value >= today:
            raise serializers.ValidationError("DOB must be in the past")
        return value

    def validate_password(self, value):
        if len(value) < 6:
            raise serializers.ValidationError(
                "Password must be at least 6 characters long"
            )
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)  
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        if not email or not password:
            raise serializers.ValidationError("Email and password required")

        user = authenticate(email=email, password=password)

        if not user:
            raise serializers.ValidationError("Invalid credentials")

        data['user'] = user
        return data


class ProfileSerializer(serializers.ModelSerializer):
    posts = PostSerializer(many=True, read_only=True)
    
    pic = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'email',
            'dob',
            'pic',
            'posts'
        ]
        
    def get_pic(self, obj):
        request = self.context.get("request")
        if obj.pic and request:
            return request.build_absolute_uri(obj.pic.url)
        return None
    
