from datetime import datetime, time, timedelta
from .models import Disponibilite

def generer_disponibilites(salle, date):
    debut = time(8, 0)
    fin = time(18, 0)
    current = datetime.combine(date, debut)
    end = datetime.combine(date, fin)

    pas = timedelta(hours=2)

    while current < end:
        heure = current.time()

        if not Disponibilite.objects.filter(salle=salle, date=date, heure=heure).exists():
            Disponibilite.objects.create(
                salle=salle,
                date=date,
                heure=heure,
                est_reservee=False
            )

        current += pas

from datetime import datetime, timedelta, time

def generer_plages_horaires(date_debut, date_fin, heure_debut_str="08:00", heure_fin_str="18:00", intervalle_minutes=60):
    plages = []
    current_date = date_debut

    # Gérer le format si ce sont des objets time déjà
    if isinstance(heure_debut_str, str):
        heure_debut = datetime.strptime(heure_debut_str, "%H:%M").time()
    else:
        heure_debut = heure_debut_str

    if isinstance(heure_fin_str, str):
        heure_fin = datetime.strptime(heure_fin_str, "%H:%M").time()
    else:
        heure_fin = heure_fin_str

    while current_date <= date_fin:
        h_debut = datetime.combine(current_date, heure_debut)
        h_fin = datetime.combine(current_date, heure_fin)

        while h_debut < h_fin:
            h_suivante = h_debut + timedelta(minutes=intervalle_minutes)
            if h_suivante > h_fin:
                break
            plages.append({
                'date': current_date,
                'heure_debut': h_debut.time(),
                'heure_fin': h_suivante.time(),
            })
            h_debut = h_suivante

        current_date += timedelta(days=1)

    return plages

from datetime import datetime, timedelta, time
from .models import Salle, Disponibilite

"""
Command: python manage.py maj_dispos
Description: Met à jour automatiquement les disponibilités pour chaque salle,
en s'assurant que les 6 prochains mois sont toujours couverts.
Recommandé à exécuter quotidiennement via un cron sur le serveur de production.
"""

def mettre_a_jour_disponibilites():
    today = datetime.now().date()
    limite_future = today + timedelta(days=90)

    # Créneaux horaires (08h à 18h par tranches de 1h)
    horaires = [(time(h, 0), time(h + 1, 0)) for h in range(8, 18)]

    for salle in Salle.objects.all():
        # Récupérer toutes les dates déjà existantes pour cette salle dans la période
        dates_existantes = set(
            Disponibilite.objects.filter(salle=salle, date__gte=today, date__lte=limite_future)
            .values_list('date', flat=True)
            .distinct()
        )

        disponibilites = []

        for i in range(90):
            date_courante = today + timedelta(days=i)

            if date_courante in dates_existantes:
                continue  # On saute les dates déjà existantes

            for heure_debut, heure_fin in horaires:
                disponibilites.append(
                    Disponibilite(
                        salle=salle,
                        date=date_courante,
                        heure_debut=heure_debut,
                        heure_fin=heure_fin,
                        est_reservee=False
                    )
                )

        Disponibilite.objects.bulk_create(disponibilites)
        print(f"{len(disponibilites)} disponibilités ajoutées pour la salle {salle.nom}")
