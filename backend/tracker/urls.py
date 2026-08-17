from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.api_login, name='api_login'),
    path('dashboard/', views.api_dashboard, name='api_dashboard'),
    path('assets/', views.api_assets, name='api_assets'),
    path('assets/<str:equipment_id>/', views.api_assets, name='api_asset_detail'),
    path('rentals/', views.api_rentals, name='api_rentals'),
    path('usage/', views.api_usage, name='api_usage'),
    path('forecast/', views.api_forecast, name='api_forecast'),
    path('anomalies/', views.api_anomalies, name='api_anomalies'),
    path('customers/', views.api_customers, name='api_customers'),
    path('customers/<int:customer_id>/', views.api_customers, name='api_customer_detail'),
    path('maintenances/', views.api_maintenance, name='api_maintenances'),
    path('maintenances/<int:maintenance_id>/', views.api_maintenance, name='api_maintenance_detail'),
]
