from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated
from .models import Post
from rest_framework.decorators import action
from .serializers import PostSerializer
from rest_framework.response import Response
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from .serializers import PublicUserSerializer, PublicPostSerializer

class PostViewSet(ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Post.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        post = self.get_object()
        
        if post.user != request.user:
            return Response(
                {"error": "You can only delete your own posts"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        return super().destroy(request, *args, **kwargs)


    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        user = request.user

        if user in post.likes.all():
            post.likes.remove(user)
            return Response({"message": "Like removed"}, status=status.HTTP_200_OK)

        if user in post.dislikes.all():
            post.dislikes.remove(user)

        post.likes.add(user)
        return Response({"message": "Post liked"}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def dislike(self, request, pk=None):
        post = self.get_object()
        user = request.user

        if user in post.dislikes.all():
            post.dislikes.remove(user)
            return Response({"message": "Dislike removed"}, status=status.HTTP_200_OK)

        if user in post.likes.all():
            post.likes.remove(user)

        post.dislikes.add(user)
        return Response({"message": "Post disliked"}, status=status.HTTP_200_OK)


User = get_user_model()
class PublicProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, user_id):
        user = get_object_or_404(User, id=user_id)

        posts = (
            Post.objects.filter(user=user)
            .prefetch_related("likes", "dislikes")
            .order_by("-created_at")
        )

        return Response({
            "user": PublicUserSerializer(user,context={"request": request}).data,
            "posts": PublicPostSerializer(posts, many=True,context={"request": request}).data
        })