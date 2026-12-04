from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsStaffOrReadOnly(BasePermission):
    """
    Anyone can read (GET, HEAD, OPTIONS). Creating, changing and deleting is only
    for the shop staff (is_staff) — a customer with a valid token gets 403.
    """

    message = 'Only shop staff can change this resource.'

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)
