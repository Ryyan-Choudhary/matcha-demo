from django.urls import path

from . import views

urlpatterns = [
    path("csrf/", views.csrf),
    path("menu/", views.menu),
    path("deals/", views.deals),
    path("memberships/", views.memberships),
    path("memberships/join/", views.join_membership),
    path("reservations/", views.reserve),
    path("orders/", views.place_order),
]
