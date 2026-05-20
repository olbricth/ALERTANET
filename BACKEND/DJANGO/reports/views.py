import os
import requests
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from .models import Report
from .serializers import ReportSerializer

JAVA_WEBHOOK_URL = os.environ.get('JAVA_WEBHOOK_URL', 'http://java:8080/api/reports/webhook/reports')


def notify_java(data):
    try:
        payload = {
            "reporter":         data.get("reporter", ""),
            "contact":          data.get("contact", ""),
            "location":         data.get("location", ""),
            "description":      data.get("description", ""),
            "status":           data.get("status", "Ongoing"),
            "timestamp":        str(data.get("timestamp", "")),
            "attached_image":   data.get("attached_image", None),
            "latitude":         data.get("latitude", None),
            "longitude":        data.get("longitude", None),
            "pinpoint_address": data.get("pinpoint_address", None),
        }
        requests.post(JAVA_WEBHOOK_URL, json=payload, timeout=30)
    except Exception as e:
        print("Failed to notify Java backend:", e)


def broadcast_ws(data):
    channel_layer = get_channel_layer()
    try:
        async_to_sync(channel_layer.group_send)(
            "reports",
            {"type": "send_report", "data": data},
        )
    except Exception as e:
        print("Failed to broadcast WebSocket:", e)


class ReportViewSet(viewsets.ModelViewSet):
    queryset         = Report.objects.all().order_by('-timestamp')
    serializer_class = ReportSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = serializer.save()
        data   = ReportSerializer(report).data
        notify_java(data)
        broadcast_ws(data)
        return Response(data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    @action(detail=False, methods=['get'], url_path='ongoing')
    def ongoing(self, request):
        qs = Report.objects.filter(status='Ongoing').order_by('-timestamp')
        return Response(ReportSerializer(qs, many=True).data)

    @action(detail=False, methods=['get'], url_path='solved')
    def solved(self, request):
        qs = Report.objects.filter(status='Solved').order_by('-timestamp')
        return Response(ReportSerializer(qs, many=True).data)