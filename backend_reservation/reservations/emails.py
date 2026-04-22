from django.core.mail import send_mail
from django.conf import settings

def envoyer_mail_notification(sujet, message, destinataire):
    send_mail(
        sujet,
        message,
        settings.EMAIL_HOST_USER,
        [destinataire],
        fail_silently=False,
    )
