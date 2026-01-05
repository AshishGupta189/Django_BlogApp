from rest_framework import serializers
from .models import Post
from django.contrib.auth import get_user_model

User = get_user_model()

class PostOwnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'pic'
        ]

class PostSerializer(serializers.ModelSerializer):
    likes_count = serializers.SerializerMethodField()
    dislikes_count = serializers.SerializerMethodField()
    owner = PostOwnerSerializer(source='user', read_only=True)

    class Meta:
        model = Post
        fields = [
            'id',
            'owner',           # ✅ added
            'description',
            'image',
            'created_at',
            'likes_count',
            'dislikes_count'
        ]
        read_only_fields = [
            'id',
            'created_at',
            'likes_count',
            'dislikes_count',
            'owner'
        ]

    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_dislikes_count(self, obj):
        return obj.dislikes.count()

class PublicUserSerializer(serializers.ModelSerializer):
    pic = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ["id", "full_name", "pic"]
        
    def get_pic(self, obj):
        request = self.context.get("request")
        if obj.pic:
            return request.build_absolute_uri(obj.pic.url)
        return None

class BasePostSerializer(serializers.ModelSerializer):
    likes_count = serializers.SerializerMethodField()
    dislikes_count = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    owner = PostOwnerSerializer(source='user', read_only=True)

    class Meta:
        model = Post
        fields = [
            "id",
            "description",
            'owner',
            "image",
            "created_at",
            "likes_count",
            "dislikes_count",
        ]
        
    def get_image(self, obj):
        request = self.context.get("request")
        if obj.image:
            return request.build_absolute_uri(obj.image.url)
        return None
    
    def get_likes_count(self, obj):
        return obj.likes.count()

    def get_dislikes_count(self, obj):
        return obj.dislikes.count()

class PublicPostSerializer(BasePostSerializer):
    pass

