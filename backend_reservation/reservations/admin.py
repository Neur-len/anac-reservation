from django.contrib import admin
from .models import Salle, Reservation, Disponibilite, Profile, PlageHoraire

@admin.register(Salle)
class SalleAdmin(admin.ModelAdmin):
    list_display = ('nom', 'capacite')
    search_fields = ('nom',)

@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ('user', 'salle', 'date_debut', 'statut', 'get_plages')

    def get_plages(self, obj):
        plages_formatees = []
        for p in obj.plages.all():
            # Vérifie que date, heure_debut et heure_fin ne sont pas None
            if p.date and p.heure_debut and p.heure_fin:
                plages_formatees.append(
                    f"{p.date.strftime('%Y-%m-%d')} {p.heure_debut.strftime('%H:%M')} - {p.heure_fin.strftime('%H:%M')}"
                )
            else:
                # Cas où une valeur manque, tu peux choisir d'afficher un texte ou ignorer
                plages_formatees.append("Date ou heure manquante")
        return ", ".join(plages_formatees)



@admin.register(Disponibilite)
class DisponibiliteAdmin(admin.ModelAdmin):
    list_display = ('salle', 'date', 'heure_debut', 'heure_fin', 'est_reservee')
    list_filter = ('date', 'salle')

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role')
