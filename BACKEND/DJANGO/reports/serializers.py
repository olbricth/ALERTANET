from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Report
        fields = [
            "id",
            "reporter",
            "contact",
            "location",
            "description",
            "status",
            "timestamp",
            "attached_image",
            # pinpoint fields
            "latitude",
            "longitude",
            "pinpoint_address",
        ]
        # All fields are writable; reporter, contact, and pinpoint are optional
        extra_kwargs = {
            "reporter":         {"required": False, "allow_blank": True, "allow_null": True},
            "contact":          {"required": False, "allow_blank": True, "allow_null": True},
            "location":         {"required": False, "allow_blank": True, "allow_null": True},
            "attached_image":   {"required": False, "allow_null": True},
            "latitude":         {"required": False, "allow_null": True},
            "longitude":        {"required": False, "allow_null": True},
            "pinpoint_address": {"required": False, "allow_blank": True, "allow_null": True},
        }