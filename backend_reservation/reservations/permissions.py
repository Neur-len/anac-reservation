from rest_framework.permissions import IsAdminUser

class AdminOnlyMixin:
    permission_classes = [IsAdminUser]
