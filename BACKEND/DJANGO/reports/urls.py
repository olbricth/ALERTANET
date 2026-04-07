from django.urls import path
from . import views

urlpatterns = [
    path('', views.report_list_create, name='report-list-create'),
    path('<int:pk>/', views.report_detail, name='report-detail'),
]
