# backend_reservation/urls.py

from django.contrib import admin
from django.urls import path, include
from rest_framework import routers
from reservations.views import SalleViewSet, ReservationViewSet, DisponibiliteViewSet, disponibilites_formatees, dates_disponibles, MesReservationsView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from reservations.views import user_profile


router = routers.DefaultRouter()
router.register(r'salles', SalleViewSet)
router.register(r'reservations', ReservationViewSet)
router.register(r'disponibilites', DisponibiliteViewSet)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/', include('reservations.urls')),
    path('api/disponibilites_formatees/', disponibilites_formatees, name='disponibilites_formatees'), 
    path('api/user/profile/', user_profile), 
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'), 
    path('api/mes-reservations/', MesReservationsView.as_view(), name='mes-reservations'),
    path('api/dates_disponibles/', dates_disponibles, name='dates_disponibles'),
]


