from django.contrib import admin

from .models import Deal, MembershipSignup, MenuItem, Order, Reservation


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = ["name", "category", "price", "featured", "available"]
    list_filter = ["category", "available"]


@admin.register(Deal)
class DealAdmin(admin.ModelAdmin):
    list_display = ["name", "price", "was_price", "active"]


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ["code", "name", "date", "time", "party_size", "seating"]
    list_filter = ["seating", "date"]


@admin.register(MembershipSignup)
class MembershipSignupAdmin(admin.ModelAdmin):
    list_display = ["code", "name", "tier", "created"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["code", "name", "pickup", "total", "created"]
