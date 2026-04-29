from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    location = serializers.CharField(max_length=255, required=False, default='Unknown')

    class Meta:
        model = Report
        fields = ['id', 'reporter', 'contact', 'location', 'description', 'status', 'timestamp']
        read_only_fields = ['id', 'timestamp']

    def to_internal_value(self, data):
        allowed = {f for f in self.fields if f not in self.Meta.read_only_fields}
        filtered = {k: v for k, v in data.items() if k in allowed}
        return super().to_internal_value(filtered)
