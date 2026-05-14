from django.db import models

class Report(models.Model):
    STATUS_CHOICES = [
        ('Ongoing', 'Ongoing'),
        ('Solved', 'Solved'),
        ('Archived', 'Archived'),
        ('Ignored', 'Ignored'),
        ('ONGOING', 'ONGOING'),
        ('SOLVED', 'SOLVED'),
    ]

    reporter       = models.CharField(max_length=255)
    contact        = models.CharField(max_length=255, blank=True, null=True)
    location       = models.CharField(max_length=255)
    description    = models.TextField()
    status         = models.CharField(max_length=255, choices=STATUS_CHOICES, default='Ongoing')
    timestamp      = models.DateTimeField(auto_now_add=True)
    attached_image = models.TextField(blank=True, null=True)  # stores base64 data-URL

    def __str__(self):
        return f"{self.reporter} - {self.location}"