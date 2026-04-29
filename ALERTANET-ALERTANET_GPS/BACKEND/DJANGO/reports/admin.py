from django.contrib import admin
from .models import Report

@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('id', 'reporter', 'status', 'timestamp')
    list_filter = ('status', 'timestamp')
    search_fields = ('reporter', 'contact', 'location', 'description')