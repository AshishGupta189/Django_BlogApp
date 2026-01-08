from django.urls import path
from .views import SignupAPI,LoginAPI,ProfileView,LogoutView,MeView

urlpatterns = [
    path('signup/', SignupAPI.as_view()),
    path('login/',LoginAPI.as_view()),
    path('profile/', ProfileView.as_view()),
    path("logout/", LogoutView.as_view()),
    path("me/", MeView.as_view()),
]
