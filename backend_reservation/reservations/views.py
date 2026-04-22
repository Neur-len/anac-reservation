# reservations/views.py

from rest_framework import viewsets
from .models import Salle, Reservation, Disponibilite, PlageHoraire
from .serializers import SalleSerializer, ReservationSerializer, DisponibiliteSerializer, PlageHoraireSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .serializers import ProfileSerializer
from .models import Profile, Reservation
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from rest_framework.views import APIView
from .utils import generer_disponibilites
from rest_framework.exceptions import PermissionDenied
from .emails import envoyer_mail_notification
from django.conf import settings


def peut_reserver(user):
        return hasattr(user, 'profile') and user.profile.role in ['personnel', 'gestionnaire', 'admin']
from datetime import datetime, timedelta, time

def generer_plages_horaires(date_debut, date_fin, heure_debut, heure_fin):
    plages = []
    date_courante = date_debut
    while date_courante <= date_fin:
        h_debut = heure_debut if date_courante == date_debut else time(8, 0)
        h_fin = heure_fin if date_courante == date_fin else time(18, 0)

        h = datetime.combine(date_courante, h_debut)
        fin = datetime.combine(date_courante, h_fin)

        while h < fin:
            plages.append({
                'date': date_courante,
                'heure_debut': h.time(),
                'heure_fin': (h + timedelta(hours=1)).time()
            })
            h += timedelta(hours=1)

        date_courante += timedelta(days=1)

    return plages

# backend_reservation/reservations/views.py
#vue pour le changement de mot de passe en cas d'oubli
from django.contrib.auth.tokens import default_token_generator
from django.contrib.auth.models import User
from django.utils.http import urlsafe_base64_encode
from django.utils.encoding import force_bytes
from django.core.mail import send_mail
from django.conf import settings
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status

class PasswordForgotView(APIView):
    def post(self, request):
        email = request.data.get('email')
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"detail": "Utilisateur non trouvé."}, status=status.HTTP_404_NOT_FOUND)

        token = default_token_generator.make_token(user)
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        reset_link = f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}/"

        send_mail(
            subject="Réinitialisation de votre mot de passe",
            message=f"Bonjour {user.first_name},\n\nCliquez sur ce lien pour réinitialiser votre mot de passe : {reset_link}\n\nSi vous n'avez pas demandé cette réinitialisation, ignorez ce mail.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
        )

        return Response({"detail": "E-mail de réinitialisation envoyé."})

from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_decode
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.contrib.auth.models import User

class PasswordResetView(APIView):
    def post(self, request):
        uid = request.data.get("uid")
        token = request.data.get("token")
        password = request.data.get("password")

        try:
            user_id = urlsafe_base64_decode(uid).decode()
            user = User.objects.get(pk=user_id)
        except (User.DoesNotExist, ValueError, TypeError):
            return Response({"detail": "Lien invalide."}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({"detail": "Token invalide ou expiré."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(password)
        user.save()
        return Response({"detail": "Mot de passe réinitialisé avec succès."})

# VueSet permettant de gérer les opérations CRUD sur le modèle Salle
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Salle, Disponibilite
from .serializers import SalleSerializer
from datetime import date

class SalleViewSet(viewsets.ModelViewSet):
    queryset = Salle.objects.all()
    serializer_class = SalleSerializer

    @action(detail=True, methods=['get'])
    def planning(self, request, pk=None):
        salle = self.get_object()
        
        # On récupère toutes les disponibilités futures
        disponibilites = Disponibilite.objects.filter(
            salle=salle,
            date__gte=date.today()
        ).order_by('date', 'heure_debut')

        planning = {}
        for dispo in disponibilites:
            d_str = dispo.date.strftime('%Y-%m-%d')
            if d_str not in planning:
                planning[d_str] = []
            planning[d_str].append({
                "heure_debut": dispo.heure_debut.strftime('%H:%M'),
                "heure_fin": dispo.heure_fin.strftime('%H:%M'),
                "est_libre": not dispo.est_reservee
            })

        return Response(planning)



# reservation_salles/views.py
# reservation_salles/views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from .utils import mettre_a_jour_disponibilites

@api_view(['POST'])
@permission_classes([IsAuthenticated])  # Ou enlève ça si tu veux permettre à tout le monde pendant le dev
def maj_disponibilites_api(request):
    mettre_a_jour_disponibilites()
    return Response({'message': 'Disponibilités mises à jour avec succès.'})


from .models import Disponibilite

from .models import Reservation, Disponibilite, PlageHoraire  # 👈 n'oublie pas d'importer PlageHoraire

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from .models import Reservation, Disponibilite, PlageHoraire
from .serializers import ReservationSerializer
from datetime import time



# VueSet pour gérer les réservations
# Il permet de créer, lire, mettre à jour et supprimer des réservations
class ReservationViewSet(viewsets.ModelViewSet):
    serializer_class = ReservationSerializer
    queryset = Reservation.objects.all()
    permission_classes = [IsAuthenticated]
    


# Cette méthode est appelée lors de la création d'une réservation
# Elle vérifie la disponibilité des créneaux horaires avant de créer la réservation
    def perform_create(self, serializer):
        from rest_framework.exceptions import ValidationError
        from .models import Disponibilite, PlageHoraire
        from .utils import generer_plages_horaires
        from datetime import datetime

        user = self.request.user
        if not peut_reserver(user):
            raise PermissionDenied("Vous n'êtes pas autorisé à réserver une salle.")

        salle = serializer.validated_data['salle']
        date_debut = serializer.validated_data['date_debut']
        date_fin = serializer.validated_data['date_fin']
        heure_debut = serializer.validated_data['heure_debut']
        heure_fin = serializer.validated_data['heure_fin']
        titre = self.request.data.get('titre', '')
        participants = self.request.data.get('participants', None)
        
        plages_choisies = self.request.data.get('plages_horaires', None)
        plages_a_reserver = []

        if plages_choisies:
            # --- Réservation courte durée : on prend les plages choisies ---
            for plage in plages_choisies:
                # On sécurise l'accès à la clé 'date'
                if 'date' in plage:
                    date_obj = datetime.strptime(plage['date'], '%Y-%m-%d').date()
                else:
                    # Si la date n’est pas envoyée, on peut soit lever une erreur, soit utiliser la date_debut
                    date_obj = date_debut  

                heure_debut_obj = datetime.strptime(plage['heure_debut'], '%H:%M:%S').time()
                heure_fin_obj = datetime.strptime(plage['heure_fin'], '%H:%M:%S').time()

                plages_a_reserver.append({
                    'date': date_obj,
                    'heure_debut': heure_debut_obj,
                    'heure_fin': heure_fin_obj,
                })

        else:
            # --- Réservation longue durée : génération automatique des plages ---
            plages_a_reserver = generer_plages_horaires(date_debut, date_fin, heure_debut, heure_fin)
            # plages_a_reserver.extend(plages_generées)


        # 🔍 Vérification des disponibilités
        indisponibles = []
        for plage in plages_a_reserver:
            dispo = Disponibilite.objects.filter(
                salle=salle,
                date=plage['date'],
                heure_debut=plage['heure_debut'],
                est_reservee=False
            ).first()
            if not dispo:
                indisponibles.append(f"{plage['date']} à {plage['heure_debut'].strftime('%H:%M')}")

        if indisponibles:
            raise ValidationError({
                "detail": f"Les créneaux suivants sont déjà réservés : {', '.join(indisponibles)}"
            })

        # ✅ Création de la réservation
        reservation = Reservation.objects.create(
            user=user,
            salle=salle,
            date_debut=date_debut,
            date_fin=date_fin,
            heure_debut=heure_debut,
            heure_fin=heure_fin,
            titre=titre,
            participants=participants
        )

        # ✅ Enregistrement des plages et mise à jour des disponibilités
        for plage in plages_a_reserver:
            PlageHoraire.objects.create(
                reservation=reservation,
                date=plage['date'],
                heure_debut=plage['heure_debut'],
                heure_fin=plage['heure_fin']
            )
            dispo = Disponibilite.objects.filter(
                salle=salle,
                date=plage['date'],
                heure_debut=plage['heure_debut'],
                est_reservee=False
            ).first()
            if dispo:
                dispo.est_reservee = True
                dispo.save()
                # Envoi d'e-mail après création
    
        
        envoyer_mail_notification(
            'Nouvelle réservation',
            f'Une nouvelle réservation a été faite par {self.request.user.get_full_name()}. Veuillez vous connecter pour examiner la demande.',
            settings.GESTIONNAIRE_EMAIL
        )

        envoyer_mail_notification(
            'Confirmation de réservation',
            'Votre réservation a bien été enregistrée et est en attente de validation.',
            self.request.user.email
        )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()

        # Libération des plages réservées
        for plage in instance.plages.all():
            try:
                dispo = Disponibilite.objects.get(
                    salle=instance.salle,
                    date=plage.date,  
                    heure_debut=plage.heure_debut,
                    heure_fin=plage.heure_fin
                )
                dispo.est_reservee = False
                dispo.save()
            except Disponibilite.DoesNotExist:
                pass

        # Suppression de la réservation
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    def perform_update(self, serializer):
        instance = serializer.save()

        if instance.statut == 'validee':
            envoyer_mail_notification(
                'Réservation validée',
                'Nous avons le plaisir de vous informer que votre réservation a été validée. Vous pouvez accéder à la salle et à la date et heure prévues dans votre réservation.',
                instance.user.email
            )

        if instance.statut == 'refusee':
           
            for plage in instance.plages.all():
                try:
                    dispo = Disponibilite.objects.get(
                        salle=instance.salle,
                        date=plage.date,  # date précise de la plage
                        heure_debut=plage.heure_debut,
                        heure_fin=plage.heure_fin
                    )
                    dispo.est_reservee = False
                    dispo.save()
                except Disponibilite.DoesNotExist:
                    continue
            envoyer_mail_notification(
            'Réservation refusée',
            f'Nous regrettons de vous informer que votre réservation n\'a pas pu être validée pour le motif suivant : {instance.motif_refus}',
            instance.user.email
        )


#fonction qui permet d'annuler une réservation
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def annuler_reservation(request, pk):
    try:
        reservation = Reservation.objects.get(pk=pk)
        reservation.statut = 'annulee'
        reservation.save()

        # Libération des créneaux
        for plage in reservation.plages.all():
            dispo = Disponibilite.objects.filter(
                salle=reservation.salle,
                date=plage.date,  
                heure_debut=plage.heure_debut,
                heure_fin=plage.heure_fin
            ).first()
            if dispo:
                dispo.est_reservee = False
                dispo.save()

        return Response({'message': 'Réservation annulée.'})
    except Reservation.DoesNotExist:
        return Response({'error': 'Réservation introuvable'}, status=404)


#Ajout de l'api mes réservations pour pouvoir récupérer les réservations fait par les users


from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Reservation

#Vue API pour récupérer les réservations de l'utilisateur connecté
# Elle nécessite que l'utilisateur soit authentifié
class MesReservationsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        reservations = Reservation.objects.filter(user=request.user)
        data = []

        for res in reservations:
            est_longue_duree = res.date_debut and res.date_fin and res.date_debut != res.date_fin

            data.append({
                "id": res.id,
                "salle": res.salle.id,
                "salle_nom": res.salle.nom,

                # Pour courte durée, on garde la date unique
                "date": res.date_debut if not est_longue_duree else None,

                # Pour longue durée, on ajoute les dates et horaires
                "date_debut": res.date_debut if est_longue_duree else None,
                "date_fin": res.date_fin if est_longue_duree else None,
                "heure_debut": res.heure_debut.strftime('%H:%M') if est_longue_duree and res.heure_debut else None,
                "heure_fin": res.heure_fin.strftime('%H:%M') if est_longue_duree and res.heure_fin else None,

                # Plages horaires si c'est une réservation courte durée
                "plages": [
                    {
                        "heure_debut": plage.heure_debut.strftime('%H:%M'),
                        "heure_fin": plage.heure_fin.strftime('%H:%M')
                    } for plage in res.plages.all()
                ] if not est_longue_duree else [],

                "motif_refus": res.motif_refus,
                "statut": res.statut,
                "titre": res.titre,
                "participants": res.participants,
                "type": "longue" if est_longue_duree else "courte"
            })

        return Response(data)




# VueSet pour gérer les disponibilités
# Il permet de créer, lire, mettre à jour et supprimer des disponibilités
class DisponibiliteViewSet(viewsets.ModelViewSet):
    queryset = Disponibilite.objects.all()
    serializer_class = DisponibiliteSerializer


from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Disponibilite

from rest_framework.decorators import api_view
from rest_framework.response import Response
from datetime import datetime
from .models import Salle, Disponibilite
from .utils import generer_disponibilites  

# Permet de récupérer les disponibilités formatées pour une salle et une date données
# Elle nécessite que la salle et la date soient passées en paramètres de requête
@api_view(['GET'])
def disponibilites_formatees(request):
    from datetime import datetime
    from .utils import generer_disponibilites

    salle_id = request.query_params.get('salle')
    date_str = request.query_params.get('date')

    if not salle_id or not date_str:
        return Response({'error': 'Paramètres manquants'}, status=400)

    try:
        date = datetime.strptime(date_str, "%Y-%m-%d").date()
        salle = Salle.objects.get(id=salle_id)
    except:
        return Response({'error': 'Salle ou date invalide'}, status=400)

    # Générer les disponibilités s’il n’y en a pas encore
    if not Disponibilite.objects.filter(salle=salle, date=date).exists():
        generer_disponibilites(salle, date)

    # On récupère toutes les disponibilités du jour
    disponibilites = Disponibilite.objects.filter(
        salle=salle,
        date=date
    ).order_by('heure_debut')

    # Formatage final avec info réservée ou pas
    data = [
        {
            'heure_debut': dispo.heure_debut.strftime('%H:%M'),
            'heure_fin': dispo.heure_fin.strftime('%H:%M'),
            'est_reservee': dispo.est_reservee
        }
        for dispo in disponibilites
    ]

    return Response(data)




#Permet de renvoyer les informations de l'utilisateur connecté
#Nécessite que l'utilisateur soit authentifié via JWT
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):
    try:
        profile = Profile.objects.get(user=request.user)
    except Profile.DoesNotExist:
        return Response({'error': 'Profil non trouvé'}, status=404)

    serializer = ProfileSerializer(profile)
    return Response(serializer.data)


from django.core.mail import send_mail
from django.conf import settings

from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings

from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Disponibilite
from datetime import date

# Permet de récupérer les dates disponibles pour une salle donnée
# Elle nécessite que l'ID de la salle soit passé en paramètre de requête

from datetime import datetime

@api_view(['GET'])
def dates_disponibles(request):
    salle_id = request.query_params.get('salle')
    if not salle_id:
        return Response({'error': 'Salle manquante'}, status=400)

    disponibilites = Disponibilite.objects.filter(
        salle_id=salle_id,
        est_reservee=False,
        date__gte=date.today()
    ).values_list('date', flat=True).distinct()

    # Forcer le format au bon type avant de formatter
    dates_formattees = []
    for d in disponibilites:
        if isinstance(d, str):
            d = datetime.strptime(d, '%Y-%m-%d').date()
        dates_formattees.append(d.strftime('%Y-%m-%d'))

    return Response(dates_formattees)

@api_view(['GET'])
def planning_salle(request):
    salle_id = request.query_params.get('salle')
    date_debut_str = request.query_params.get('date_debut')
    date_fin_str = request.query_params.get('date_fin')

    if not salle_id or not date_debut_str or not date_fin_str:
        return Response({'error': 'Paramètres manquants.'}, status=400)

    try:
        date_debut = datetime.strptime(date_debut_str, "%Y-%m-%d").date()
        date_fin = datetime.strptime(date_fin_str, "%Y-%m-%d").date()
        salle = Salle.objects.get(id=salle_id)
    except Exception as e:
        return Response({'error': f'Données invalides : {e}'}, status=400)

    # 🟦 NOUVEAU : Génération automatique des disponibilités manquantes
    from datetime import timedelta
    current_day = date_debut
    while current_day <= date_fin:
        if not Disponibilite.objects.filter(salle=salle, date=current_day).exists():
            generer_disponibilites(salle, current_day)
        current_day += timedelta(days=1)

    # Récupérer toutes les disponibilités
    disponibilites = Disponibilite.objects.filter(
        salle=salle,
        date__gte=date_debut,
        date__lte=date_fin
    ).order_by('date', 'heure_debut')

    # Formatage pour FullCalendar
    data = []
    for dispo in disponibilites:
        start_datetime = datetime.combine(dispo.date, dispo.heure_debut)
        end_datetime = datetime.combine(dispo.date, dispo.heure_fin)
        data.append({
            'id': dispo.id,
            'title': "Réservé" if dispo.est_reservee else "Libre",
            'start': start_datetime.isoformat(),
            'end': end_datetime.isoformat(),
        })

    return Response(data)

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from .models import Reservation, Salle
from .serializers import ReservationSerializer, SalleSerializer, UserCreationWithProfileSerializer
from django.shortcuts import get_object_or_404


#Vues pour le dashboard admin
# Vue 1 - Statistiques globales pour le dashboard admin
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_stats(request):
    if not request.user.is_staff:
        return Response({"detail": "Accès non autorisé."}, status=403)

    total_reservations = Reservation.objects.count()
    en_attente = Reservation.objects.filter(statut='en_attente').count()
    validees = Reservation.objects.filter(statut='validee').count()
    refusees = Reservation.objects.filter(statut='refusee').count()
    total_salles = Salle.objects.count()
    total_users = User.objects.count()

    return Response({
        "total_reservations": total_reservations,
        "en_attente": en_attente,
        "validees": validees,
        "refusees": refusees,
        "total_salles": total_salles,
        "total_users": total_users,
    })

@api_view(['GET', 'POST', ])
@permission_classes([IsAuthenticated])
def admin_users(request):
    if not request.user.is_staff:
        return Response({"detail": "Accès non autorisé."}, status=403)

    from .serializers import UserSerializer

    if request.method == 'GET':
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)


    elif request.method == 'POST':
        serializer = UserCreationWithProfileSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)
    
    

    # # # Mise à jour du profil
    # # role = request.data.get('role')
    # # if hasattr(user, 'profile'):
    # #     user.profile.role = role
    # #     user.profile.save()
    # # else:
    # #     Profile.objects.create(user=user, role=role)

    # return Response({"message": "Utilisateur mis à jour avec succès"})

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def admin_user_detail(request, id):
    try:
        user = User.objects.get(pk=id)
    except User.DoesNotExist:
        return Response({"error": "Utilisateur non trouvé"}, status=404)

    if request.method == 'PUT':
        user.username = request.data.get('username', user.username)
        user.first_name = request.data.get('first_name', user.first_name)
        user.last_name = request.data.get('last_name', user.last_name)
        user.email = request.data.get('email', user.email)
        password = request.data.get('password', None)
        if password:
            user.set_password(password)
        user.save()

        # Gère le profil (création ou mise à jour)
        role = request.data.get('role', 'personnel')
        if hasattr(user, 'profile'):
            user.profile.role = role
            user.profile.save()
        else:
            Profile.objects.create(user=user, role=role)

        return Response({"message": "Utilisateur mis à jour avec succès"})

    elif request.method == 'DELETE':
        user.delete()
        return Response({"message": "Utilisateur supprimé avec succès"})

# views.py
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .serializers import ProfileSerializer

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .serializers import UserSerializer  # ou ton chemin exact

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    user = request.user
    serializer = UserSerializer(user)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def skip_password_change(request):
    profile = request.user.profile
    if profile.first_login:
        profile.first_login = False
        profile.save()
        return Response({'message': 'Vous avez choisi de garder votre mot de passe actuel.'})
    return Response({'message': 'Déjà marqué comme connecté.'}, status=400)

from django.contrib.auth.hashers import check_password

import re
from django.core.exceptions import ValidationError

def valider_mot_de_passe(password):
    if len(password) < 8:
        raise ValidationError("Le mot de passe doit contenir au moins 8 caractères.")
    if not re.search(r'[A-Z]', password):
        raise ValidationError("Le mot de passe doit contenir au moins une majuscule.")
    if not re.search(r'[a-z]', password):
        raise ValidationError("Le mot de passe doit contenir au moins une minuscule.")
    if not re.search(r'\d', password):
        raise ValidationError("Le mot de passe doit contenir au moins un chiffre.")

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    new_password = request.data.get('new_password')

    if not new_password:
        return Response({'error': 'Mot de passe manquant.'}, status=400)

    # ✅ Validation des contraintes
    try:
        valider_mot_de_passe(new_password)
    except ValidationError as e:
        return Response({'error': str(e)}, status=400)

    # Vérifie si le mot de passe est le même que l'ancien
    if check_password(new_password, user.password):
        return Response({'error': 'Aucun changement détecté.Vous devez changer le mot de passe pour continuer.'}, status=400)

    # Mise à jour
    user.set_password(new_password)
    user.save()

    user.profile.first_login = False
    user.profile.save()

    return Response({'message': 'Mot de passe modifié avec succès.'})


    from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from reservations.models import Reservation

@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def delete_all_reservations(request):
    count = Reservation.objects.count()
    Reservation.objects.all().delete()
    return Response({'message': f"{count} réservations supprimées."})



# Vue 3 - Liste des réservations
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_reservations(request):
    if not request.user.is_staff:
        return Response({"detail": "Accès non autorisé."}, status=403)

    reservations = Reservation.objects.select_related('salle', 'user').all()
    data = []
    for r in reservations:
        data.append({
            'id': r.id,
            'salle': r.salle.nom,
            'date': r.date,
            'heure': r.heure,
            'statut': r.statut,
            'user': r.user.username,
            'titre' : r.titre
        })
    return Response(data)

# Vue 4 - Liste des salles
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def admin_salles(request):
    if not request.user.is_staff:
        return Response({"detail": "Accès non autorisé."}, status=403)

    salles = Salle.objects.all()
    serializer = SalleSerializer(salles, many=True)
    return Response(serializer.data)

from rest_framework import viewsets

from rest_framework.permissions import IsAdminUser
from django.contrib.auth.models import User
from .serializers import UserSerializer
from .permissions import AdminOnlyMixin
from .serializers import UserSerializer, UserCreationWithProfileSerializer


class AdminUserViewSet(AdminOnlyMixin, viewsets.ModelViewSet):
    queryset = User.objects.all()
    permission_classes = [IsAdminUser]

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreationWithProfileSerializer
        return UserSerializer

class AdminSalleViewSet(AdminOnlyMixin,viewsets.ModelViewSet):
    queryset = Salle.objects.all()
    serializer_class = SalleSerializer
class AdminReservationViewSet(AdminOnlyMixin,viewsets.ModelViewSet):
    queryset = Reservation.objects.all()
    serializer_class = ReservationSerializer
