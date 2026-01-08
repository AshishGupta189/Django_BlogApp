from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import SignupSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import LoginSerializer
from rest_framework.permissions import IsAuthenticated,AllowAny
from posts.serializers import PostSerializer
from .serializers import ProfileSerializer
from posts.models import Post
from django.utils import timezone
from datetime import datetime

class SignupAPI(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "User created"},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=400)


class LoginAPI(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data['user']
        refresh = RefreshToken.for_user(user)
        res = Response({"success": True}, status=status.HTTP_200_OK)
        res.set_cookie(
            key='access_token',
            value=str(refresh.access_token),
            httponly=True,
            secure=False,  # True in production (HTTPS)
            samesite='Lax',  # Cross-site requests ke liye important
            max_age=3600,    # Optional: lifetime
            path='/'         # Important: cookie kahan available hogi
        )
        return res
        
class ProfileView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        serializer = ProfileSerializer(
            request.user,
            context={"request": request}
        )
        return Response(serializer.data)
    
    def patch(self, request):
        user = request.user
        data = request.data

        # Update DOB
        if "dob" in data:
            try:
                dob = datetime.strptime(data["dob"], "%Y-%m-%d").date()
            except ValueError:
                return Response(
                    {"message": "Invalid date format. Use YYYY-MM-DD"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            today = timezone.now().date()

            if dob >= today:
                return Response(
                    {"message": "Date of birth must be in the past"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            user.dob = dob


        # Update Profile Pic
        if "pic" in request.FILES:
            user.pic = request.FILES["pic"]

        user.save()

        pic_url = request.build_absolute_uri(user.pic.url) if user.pic else None

        return Response({
            "full_name": user.full_name,
            "email": user.email,
            "dob": user.dob,
            "pic": pic_url,
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        response = Response(
            {"message": "Logged out successfully"},
            status=status.HTTP_200_OK
        )

        response.delete_cookie("access_token")
        return response


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "email": request.user.email,
            "full_name": request.user.full_name
        })