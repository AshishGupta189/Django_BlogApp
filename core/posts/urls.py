from rest_framework.routers import DefaultRouter
from .views import PostViewSet,PublicProfileView
from django.urls import path


router = DefaultRouter()
router.register('posts', PostViewSet, basename='posts')

urlpatterns = [
    path("public/profile/<uuid:user_id>/", PublicProfileView.as_view()),
]

urlpatterns += router.urls
