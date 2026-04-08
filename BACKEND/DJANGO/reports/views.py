from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Report
from .serializers import ReportSerializer
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
import requests

import os

JAVA_WEBHOOK_URL = os.environ.get('JAVA_WEBHOOK_URL', 'http://java:8080/api/reports/webhook/reports')


def notify_java(data):
    try:
        payload = {
            "reporter":    data.get("reporter", ""),
            "contact":     data.get("contact", ""),
            "location":    data.get("location", ""),
            "description": data.get("description", ""),
            "status":      "Ongoing",
            "timestamp":   data.get("timestamp", ""),
        }
        requests.post(JAVA_WEBHOOK_URL, json=payload, timeout=2)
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


@api_view(['GET', 'POST'])
def report_list_create(request):
    if request.method == 'GET':
        reports = Report.objects.all().order_by('-timestamp')
        serializer = ReportSerializer(reports, many=True)
        return Response(serializer.data)

    serializer = ReportSerializer(data=request.data)
    if serializer.is_valid():
        report = serializer.save()
        data = ReportSerializer(report).data
        notify_java(data)
        broadcast_ws(data)
        return Response(data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH', 'DELETE'])
def report_detail(request, pk):
    try:
        report = Report.objects.get(pk=pk)
    except Report.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        return Response(ReportSerializer(report).data)

    if request.method == 'PATCH':
        serializer = ReportSerializer(report, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    if request.method == 'DELETE':
        report.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
