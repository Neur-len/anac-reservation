# reservations/serializers.py

from rest_framework import serializers
from .models import Salle, Reservation, Disponibilite, Profile
from django.contrib.auth.models import User

from rest_framework import serializers
from .models import Salle, Reservation, PlageHoraire

class SalleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Salle
        fields = '__all__'

class PlageHoraireSerializer(serializers.ModelSerializer):
    plage_formatée = serializers.SerializerMethodField()

    class Meta:
        model = PlageHoraire
        fields = ['heure_debut', 'heure_fin', 'plage_formatée']

    def get_plage_formatée(self, obj):
        return f"{obj.heure_debut.strftime('%H:%M')} - {obj.heure_fin.strftime('%H:%M')}"

from rest_framework import serializers
from .models import Reservation, PlageHoraire
from .serializers import PlageHoraireSerializer  

from rest_framework import serializers
from .models import Reservation, PlageHoraire
from .serializers import PlageHoraireSerializer

class ReservationSerializer(serializers.ModelSerializer):
    salle_nom = serializers.CharField(source='salle.nom', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    plages = PlageHoraireSerializer(many=True, read_only=True)          # Pour l'affichage
    plages_horaires = PlageHoraireSerializer(many=True, write_only=True, required=False)  # Pour les anciennes requêtes (optionnel)

    # ✅ Nouveaux champs
    date_debut = serializers.DateField()
    date_fin = serializers.DateField()
    heure_debut = serializers.TimeField()
    heure_fin = serializers.TimeField()

    class Meta:
        model = Reservation
        fields = [
            'id', 'salle', 'salle_nom',
            'user', 'user_username',
            'date_debut', 'date_fin',
            'heure_debut', 'heure_fin',
            'plages',            # lecture seule
            'plages_horaires',   # écriture seule, optionnelle
            'statut', 'motif_refus', 'titre', 'participants'
        ]

    def create(self, validated_data):
        # Ne pas recréer ici, car le ViewSet fait déjà la création avec plages_horaires
        raise NotImplementedError("La logique de création est gérée dans le ViewSet.")


class DisponibiliteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Disponibilite
        fields = ['id', 'salle', 'date', 'heure_debut', 'heure_fin', 'est_reservee']


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    first_login = serializers.SerializerMethodField()  # ✅ on ajoute ce champ

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'is_staff', 'is_superuser', 'role', 'first_login']

    def get_role(self, obj):
        return getattr(obj.profile, 'role', None)

    def get_first_login(self, obj):  # ✅ on ajoute cette méthode
        return getattr(obj.profile, 'first_login', False)

        

    # def create(self, validated_data):
    #     profile_data = validated_data.pop('profile', {})
    #     role = profile_data.get('role', 'personnel')
    #     password = validated_data.pop('password')

    #     user = User.objects.create(**validated_data)
    #     user.set_password(password)
    #     user.save()
    #     Profile.objects.create(user=user, role=role)
    #     return user

    # def update(self, instance, validated_data):
    #     profile_data = validated_data.pop('profile', {})
    #     role = profile_data.get('role')

    #     for attr, value in validated_data.items():
    #         if attr == 'password':
    #             instance.set_password(value)
    #         else:
    #             setattr(instance, attr, value)

    #     if role:
    #         instance.profile.role = role
    #         instance.profile.save()

    #     instance.save()
    #     return instance

class ProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Profile
        fields = ['user', 'role']
from django.contrib.auth.models import User
from rest_framework import serializers

from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Profile

class UserCreationWithProfileSerializer(serializers.ModelSerializer):
    role = serializers.CharField(write_only=True)  # 👈 bien déclarer ce champ ici !

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name', 'role']
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        role = validated_data.pop('role')  # 👈 bien récupérer le champ 'role'
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # pas besoin de "hasattr" ici : on crée toujours un profil
        Profile.objects.update_or_create(user=user, defaults={'role': role})

        return user



