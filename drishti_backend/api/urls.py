from django.urls import path

from .views import detect_objects, health_check

urlpatterns = [
    path("health/", health_check, name="health-check"),
    path("detect/", detect_objects, name="detect-objects"),
]