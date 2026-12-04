from rest_framework import viewsets

from accounts.permissions import IsStaffOrReadOnly

from .models import Movie
from .serializers import MovieSerializer


class MovieViewSet(viewsets.ModelViewSet):
    """
    List, create, retrieve, update and delete movies.
    Lab 15 audit: until now anyone could create or delete movies; reads stay
    public and changes are for staff only.
    """

    permission_classes = [IsStaffOrReadOnly]
    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
