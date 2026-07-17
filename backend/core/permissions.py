from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Allow access only to users with UserProfile role='admin'."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return hasattr(request.user, 'profile') and request.user.profile.role == 'admin'


class IsTouristRole(BasePermission):
    """Allow access only to users with UserProfile role='tourist'."""

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return hasattr(request.user, 'profile') and request.user.profile.role == 'tourist'
