from django.contrib.auth.models import Group

roles = ['Administrateur', 'Gestionnaire', 'Personnel']

for role in roles:
    group, created = Group.objects.get_or_create(name=role)
    if created:
        print(f"Groupe '{role}' créé.")
    else:
        print(f"Groupe '{role}' existe déjà.")
