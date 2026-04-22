from django.db import models
from django.contrib.auth.models import User
from datetime import time
#Représente une salle de réunion qu'on peut réserver. 
#Il dispose des attributs suivants :
# - nom : le nom de la salle
# - capacite : nombre maximum de personnes que la salle peut accueillir
class Salle(models.Model):
    nom = models.CharField(max_length=100)
    capacite = models.PositiveIntegerField()

    def __str__(self):
        return self.nom

# Représente une réservation d'une salle par un utilisateur.
# Il dispose des attributs suivants :
# - user : l'utilisateur qui a fait la réservation
# - salle : la salle réservée
# - date : la date de la réservation
# - statut : le statut de la réservation (en attente, validée, refusée)
# - motif_refus : le motif de refus si la réservation est refusée
class Reservation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    salle = models.ForeignKey(Salle, on_delete=models.CASCADE)
    date_debut = models.DateField()
    date_fin = models.DateField()
    heure_debut = models.TimeField(default=time(8, 0))
    heure_fin = models.TimeField(default=time(18, 0))

    statut = models.CharField(
        max_length=50,
        choices=[
            ('en_attente', 'En cours de traitement'),
            ('validee', 'Validée'),
            ('refusee', 'Refusée'),
            ('annulee', 'Annulée'),
        ],
        default='en_attente'
    )
    motif_refus = models.TextField(blank=True, null=True)
    titre = models.CharField(max_length=255, verbose_name="Titre de la réunion")
    participants = models.PositiveIntegerField(verbose_name="Nombre de participants", null=True, blank=True)

    def __str__(self):
        return f"{self.salle.nom} - Du {self.date_debut} {self.heure_debut.strftime('%H:%M')} au {self.date_fin} {self.heure_fin.strftime('%H:%M')}"

    
    # models.py
#Réprésente les créneaux horaires disponibles pour une réservation.
# Il est en lien avec la réservation concernée et dispose des attributs suivants :
# - heure_debut : l'heure de début du créneau
# - heure_fin : l'heure de fin du créneau
class PlageHoraire(models.Model):
    reservation = models.ForeignKey('Reservation', on_delete=models.CASCADE, related_name='plages')
    date = models.DateField(null=True, blank=True)
    heure_debut = models.TimeField()
    heure_fin = models.TimeField()

#Cette fonction retourne une représentation en chaîne de caractères de la plage horaire.
    # Elle est utilisée pour afficher les créneaux horaires dans l'interface utilisateur.
    def __str__(self):
        return f"{self.heure_debut} - {self.heure_fin}"
    

class Disponibilite(models.Model):
#Elle représente les disponibilités des salles pour les réservations.
# Elle est liée à une salle et dispose des attributs suivants :
# - date : la date de disponibilité
# - heure_debut : l'heure de début de la disponibilité
# - heure_fin : l'heure de fin de la disponibilité

    salle = models.ForeignKey(Salle, on_delete=models.CASCADE, related_name='disponibilites')
    date = models.DateField()
    heure_debut = models.TimeField()
    heure_fin = models.TimeField()
    est_reservee = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.salle.nom} - {self.date} - {self.heure_debut} à {self.heure_fin}"
  
class Profile (models.Model) : 
    
# Il s'agit d'une extension du modèle utilisateur natif de Django via une relation OnetoOne
# Il permet d'ajouter des informations complémentaires aux utilisateurs notamment le rôle dans ce cas  
    ROLE_CHOICES = [
        ('personnel', 'Personnel'),
        ('gestionnaire', 'Gestionnaire'),
        ('admin', 'Administrateur'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE , related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default = 'personnel')
    first_login = models.BooleanField(default=True) 
    # first_login = models.BooleanField(default=True)
    def __str__(self):
        return f" {self.user.username } - {self.role}"