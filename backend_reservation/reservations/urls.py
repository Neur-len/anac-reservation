from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SalleViewSet, ReservationViewSet, DisponibiliteViewSet, MesReservationsView# ← ici
from django.urls import path
from .views import disponibilites_formatees, dates_disponibles
from .views import admin_stats, admin_users, admin_reservations, admin_salles
from .views import AdminUserViewSet
from .views import AdminSalleViewSet
from .views import AdminReservationViewSet
from reservations.views import PasswordForgotView, PasswordResetView,admin_users, admin_user_detail, annuler_reservation, get_profile, skip_password_change,  change_password
from .views import maj_disponibilites_api
# Création d'un routeur pour gérer les URL des API
# Il permet de regrouper les routes pour les différentes entités de l'application
router = DefaultRouter()
# Enregistre les ViewSets pour les différentes entités
# Cela permet de créer automatiquement les routes pour les opérations CRUD
router.register(r'salles', SalleViewSet)
router.register(r'reservations', ReservationViewSet)
router.register(r'disponibilites', DisponibiliteViewSet)
router.register(r'admin/users', AdminUserViewSet, basename='admin-users')
router.register(r'admin/salles', AdminSalleViewSet, basename='admin-salles')
router.register(r'admin/reservations', AdminReservationViewSet, basename='admin-reservations')

# Définition des URL de l'application
# Elles incluent les routes du routeur et des vues spécifiques
urlpatterns = [
    path('', include(router.urls)),
    path('api/disponibilites_formatees/', disponibilites_formatees, name='disponibilites_formatees'),
    path('mes-reservations/', MesReservationsView.as_view(), name='mes-reservations'),
    path('api/dates_disponibles/', dates_disponibles, name='dates_disponibles'),
    path('admin/stats/', admin_stats, name='admin_stats'),
    path('admin/utilisateurs/', admin_users, name='admin_users'),
    path('admin/reservations/', admin_reservations, name='admin_reservations'),
    path('admin/salles/', admin_salles, name='admin_salles'),
    path('admin/utilisateurs/<int:id>/', admin_user_detail),
    path('reservations/<int:pk>/annuler_reservation/', annuler_reservation, name='annuler_reservation'),
    path('profile/', get_profile, name='get_profile'),
    path('skip-password-change/', skip_password_change),
    path('change-password/', change_password), 
    path('maj-dispos/', maj_disponibilites_api, name='maj_dispos_api'),
    path('password-forgot/', PasswordForgotView.as_view(), name='password-forgot'),
    path('reset-password/', PasswordResetView.as_view(), name='reset-password'),
]


