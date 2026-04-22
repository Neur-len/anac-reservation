from django.db.models.signals import post_save, post_delete, pre_delete
from django.contrib.auth.models import User
from django.dispatch import receiver
from .models import Profile, Reservation, Disponibilite

# Signal pour créer un profil utilisateur lors de la création d'un nouvel utilisateur
# Il crée un objet Profile associé à l'utilisateur nouvellement créé
@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.create(user=instance)
    instance.profile.save()

from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Salle, Disponibilite
from datetime import datetime, timedelta, time

@receiver(post_save, sender=Salle)
def generer_disponibilites_pour_6mois(sender, instance, created, **kwargs):
    if created:
        today = datetime.now().date()
        six_mois_plus_tard = today + timedelta(days=90)

        # Créneaux de 08h à 18h (1h par plage)
        horaires = [(time(h, 0), time(h + 1, 0)) for h in range(8, 18)]

        disponibilites = []

        for jour in range(0, 90):
            date_courante = today + timedelta(days=jour)
            for heure_debut, heure_fin in horaires:
                disponibilites.append(
                    Disponibilite(
                        salle=instance,
                        date=date_courante,
                        heure_debut=heure_debut,
                        heure_fin=heure_fin,
                        est_reservee=False
                    )
                )
        
        # Création en bulk pour aller plus vite
        Disponibilite.objects.bulk_create(disponibilites)
    
# reservations/signals.py
from django.db.models.signals import post_delete
from django.dispatch import receiver
from .models import Reservation, Disponibilite
import logging
logger = logging.getLogger(__name__)

@receiver(pre_delete, sender=Reservation)
def liberer_disponibilites_avant_suppression(sender, instance, **kwargs):
    print(f"Signal pre_delete déclenché pour la réservation ID {instance.id}")
    plages = list(instance.plages.all())  # récupère en liste avant suppression
    for plage in plages:
        print(f"Libération du créneau : date={plage.date}, {plage.heure_debut} - {plage.heure_fin}")
        dispo = Disponibilite.objects.filter(
            salle=instance.salle,
            date=plage.date,
            heure_debut=plage.heure_debut,
            heure_fin=plage.heure_fin,
            est_reservee=True
        ).first()
        if dispo:
            dispo.est_reservee = False
            dispo.save()
            print(f"Créneau libéré dans Disponibilite ID {dispo.id}")
        else:
            print("Pas de disponibilité trouvée à libérer pour ce créneau.")



        



# # Signal pour mettre à jour la disponibilité d'une salle lors de la création d'une réservation
# # Il marque la disponibilité comme réservée pour la salle et la date de la réservation
# @receiver (post_delete, sender = Reservation)
# def update_disponibilite_on_delete(sender, instance, **kwargs) : 
#     for plage in instance.plages.all():
#         try:
#             dispo = Disponibilite.objects.get(
#                 salle=instance.salle,
#                 date=instance.date,
#                 heure_debut=plage.heure_debut,
#                 heure_fin=plage.heure_fin
#             )
#             # Marque la disponibilité comme non réservée
#             dispo.est_reservee = False
#             dispo.save()
#         except Disponibilite.DoesNotExist:
#             pass

# from datetime import timedelta, date
# from .models import Salle, Disponibilite


# # Signal pour générer les disponibilités d'une salle lors de sa création
# # Il crée des objets Disponibilite pour les 30 prochains jours à partir de la date actuelle
# # avec des créneaux horaires prédéfinis (de 8h à 18h)
# @receiver(post_save, sender=Salle)
# def generer_disponibilites_on_salle_creation(sender, instance, created, **kwargs):
#     if created:
#         # Génère les disponibilités pour les 30 prochains jours
#         nb_jours = 30
#         today = date.today()
#         for i in range(nb_jours):
#             jour = today + timedelta(days=i)
#             # Ici, ajoutez la logique pour les créneaux horaires (ex : 8h-18h, toutes les heures)
#             for heure in range(8, 18):  # exemple : de 8h à 18h
#                 Disponibilite.objects.get_or_create(
#                     salle=instance,
#                     date=jour,
#                     heure_debut=f"{heure:02d}:00",
#                     heure_fin=f"{heure+1:02d}:00",
#                     defaults={'est_reservee': False}
#                 )