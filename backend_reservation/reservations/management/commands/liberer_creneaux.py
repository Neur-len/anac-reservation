from datetime import date
from django.core.management.base import BaseCommand
from reservations.models import Disponibilite

class Command(BaseCommand):
    help = "Libère les créneaux passés (date antérieure à aujourd'hui)"

    def handle(self, *args, **kwargs):
        aujourd_hui = date.today()
        anciens_creneaux = Disponibilite.objects.filter(date__lt=aujourd_hui, est_reservee=True)
        nombre = anciens_creneaux.update(est_reservee=False)
        self.stdout.write(self.style.SUCCESS(f"{nombre} créneau(x) libéré(s)."))
