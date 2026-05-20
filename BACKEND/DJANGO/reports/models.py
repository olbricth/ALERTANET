from django.db import models


class Report(models.Model):
    STATUS_CHOICES = [
        ("Ongoing",  "Ongoing"),
        ("Solved",   "Solved"),
        ("Archive",  "Archive"),
        ("Ignored",  "Ignored"),
    ]

    reporter         = models.CharField(max_length=255, blank=True, null=True)
    contact          = models.CharField(max_length=50,  blank=True, null=True)
    location         = models.TextField(blank=True, null=True)
    description      = models.TextField()
    status           = models.CharField(max_length=20, choices=STATUS_CHOICES, default="Ongoing")
    timestamp        = models.CharField(max_length=64, blank=True, null=True)
    attached_image   = models.TextField(blank=True, null=True)   # base64 dataURL

    # ── Pinpoint map location ──────────────────────────────
    latitude         = models.FloatField(blank=True, null=True)
    longitude        = models.FloatField(blank=True, null=True)
    pinpoint_address = models.TextField(blank=True, null=True)
    # ──────────────────────────────────────────────────────

    class Meta:
        ordering = ["-id"]

    def __str__(self):
        return f"Report #{self.id} — {self.reporter or 'Anonymous'} [{self.status}]"