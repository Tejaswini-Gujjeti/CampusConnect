from django.db import models

# Create your models here.
from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    college = models.CharField(max_length=150)
    department = models.CharField(max_length=100)
    year_of_study = models.PositiveSmallIntegerField()
    city = models.CharField(max_length=100)
    phone = models.CharField(max_length=15, blank=True)

    def __str__(self):
        return self.user.username
    