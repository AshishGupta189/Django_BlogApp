from django.urls import path
from .views import SignupAPI,LoginAPI,ProfileView,HomeView

urlpatterns = [
    path('signup/', SignupAPI.as_view()),
    path('login/',LoginAPI.as_view()),
    path('profile/', ProfileView.as_view()),
    path('home/', HomeView.as_view()),
]
