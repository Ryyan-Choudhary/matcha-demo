import datetime as dt
import json
import os
import re
from decimal import Decimal

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import HttpResponse, JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_POST

from .models import Deal, MembershipSignup, MenuItem, Order, Reservation

TIERS = [
    {
        "id": "leaf",
        "name": "Leaf",
        "price": 0,
        "summary": "Collect a stamp with every drink.",
        "perks": {
            "Drinks included": "None",
            "Discount": "Free drink after 9 stamps",
            "Tea room": "Book up to 7 days ahead",
            "Tins and tools": "Full price",
        },
    },
    {
        "id": "weekly",
        "name": "Weekly",
        "price": 18,
        "summary": "One drink a week, plus a little off everything else.",
        "perks": {
            "Drinks included": "1 drink each week",
            "Discount": "10% off",
            "Tea room": "Book up to 30 days ahead",
            "Tins and tools": "10% off",
        },
    },
    {
        "id": "daily",
        "name": "Daily",
        "price": 59,
        "summary": "A drink every day you visit.",
        "perks": {
            "Drinks included": "1 drink each day",
            "Discount": "15% off",
            "Tea room": "1 free tea room booking a month",
            "Tins and tools": "15% off",
        },
    },
]
TIER_IDS = {t["id"] for t in TIERS}
PICKUP_CHOICES = {"asap", "30min", "60min"}
SEATING_LIMITS = {"counter": (1, 8), "tearoom": (2, 6)}


def _money(value):
    return float(value)


def _body(request):
    try:
        data = json.loads(request.body or b"{}")
    except ValueError:
        return None
    return data if isinstance(data, dict) else None


def _invalid(fields):
    return JsonResponse({"error": "Check the highlighted fields.", "fields": fields}, status=400)


def _bad_json():
    return JsonResponse({"error": "The request could not be read. Refresh the page and try again."}, status=400)


def _name_and_email(data, fields):
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    if not name:
        fields["name"] = "Enter your name."
    elif len(name) > 80:
        fields["name"] = "Use 80 characters or fewer."
    try:
        validate_email(email)
    except ValidationError:
        fields["email"] = "Enter an email address like name@example.com."
    return name, email


def opening_hours(day):
    """Return (open, last booking) for a date, or None on Mondays."""
    weekday = day.weekday()
    if weekday == 0:
        return None
    opens = dt.time(9) if weekday >= 5 else dt.time(8)
    return opens, dt.time(17, 30)


@require_GET
@ensure_csrf_cookie
def csrf(request):
    return JsonResponse({"ok": True})


@require_GET
def menu(request):
    items = [
        {
            "id": m.slug,
            "name": m.name,
            "category": m.category,
            "description": m.description,
            "price": _money(m.price),
            "tags": [t.strip() for t in m.tags.split(",") if t.strip()],
            "featured": m.featured,
        }
        for m in MenuItem.objects.filter(available=True)
    ]
    return JsonResponse({"items": items})


@require_GET
def deals(request):
    rows = [
        {
            "id": d.slug,
            "name": d.name,
            "description": d.description,
            "includes": d.includes,
            "price": _money(d.price),
            "was": _money(d.was_price),
            "valid": d.valid,
        }
        for d in Deal.objects.filter(active=True)
    ]
    return JsonResponse({"deals": rows})


@require_GET
def memberships(request):
    return JsonResponse({"tiers": TIERS})


@require_POST
def join_membership(request):
    data = _body(request)
    if data is None:
        return _bad_json()
    fields = {}
    name, email = _name_and_email(data, fields)
    tier = data.get("tier")
    if tier not in TIER_IDS:
        fields["tier"] = "Choose a membership."
    if fields:
        return _invalid(fields)
    signup = MembershipSignup.objects.create(name=name, email=email, tier=tier)
    return JsonResponse({"code": signup.code, "tier": tier}, status=201)


@require_POST
def reserve(request):
    data = _body(request)
    if data is None:
        return _bad_json()
    fields = {}
    name, email = _name_and_email(data, fields)

    today = timezone.localdate()
    day = None
    try:
        day = dt.date.fromisoformat(str(data.get("date", "")))
    except ValueError:
        fields["date"] = "Choose a date."
    if day:
        if day < today:
            fields["date"] = "That date has passed. Choose today or later."
        elif day > today + dt.timedelta(days=60):
            fields["date"] = "Bookings open 60 days ahead. Choose an earlier date."
        elif opening_hours(day) is None:
            fields["date"] = "We're closed on Mondays. Choose another day."

    slot = None
    try:
        slot = dt.time.fromisoformat(str(data.get("time", "")))
    except ValueError:
        fields["time"] = "Choose a time."
    if slot and day and "date" not in fields:
        opens, last = opening_hours(day)
        if not (opens <= slot <= last) or slot.minute not in (0, 30):
            fields["time"] = "Choose one of the listed times."
        elif day == today and slot <= timezone.localtime().time():
            fields["time"] = "That time has passed. Choose a later one."

    seating = data.get("seating")
    try:
        party = int(data.get("party_size", 0))
    except (TypeError, ValueError):
        party = 0
    if seating not in SEATING_LIMITS:
        fields["seating"] = "Choose where you'd like to sit."
    else:
        low, high = SEATING_LIMITS[seating]
        if not (low <= party <= high):
            where = "the tea room" if seating == "tearoom" else "the counter"
            fields["party_size"] = f"{where.capitalize()} seats {low} to {high} people."

    notes = str(data.get("notes", "")).strip()
    if len(notes) > 300:
        fields["notes"] = "Use 300 characters or fewer."

    if fields:
        return _invalid(fields)

    booking = Reservation.objects.create(
        name=name, email=email, date=day, time=slot, party_size=party, seating=seating, notes=notes
    )
    return JsonResponse(
        {
            "code": booking.code,
            "date": day.isoformat(),
            "time": slot.strftime("%H:%M"),
            "party_size": party,
            "seating": seating,
        },
        status=201,
    )


@require_POST
def place_order(request):
    data = _body(request)
    if data is None:
        return _bad_json()
    fields = {}
    name = str(data.get("name", "")).strip()
    if not name:
        fields["name"] = "Enter the name we should call out."
    elif len(name) > 80:
        fields["name"] = "Use 80 characters or fewer."
    pickup = data.get("pickup")
    if pickup not in PICKUP_CHOICES:
        fields["pickup"] = "Choose a pickup time."

    raw_lines = data.get("lines")
    if not isinstance(raw_lines, list) or not raw_lines:
        return JsonResponse({"error": "Your order is empty. Add something from the menu first."}, status=400)

    ids = {str(line.get("id")) for line in raw_lines if isinstance(line, dict)}
    prices = {m.slug: (m.name, m.price) for m in MenuItem.objects.filter(slug__in=ids, available=True)}
    prices.update({d.slug: (d.name, d.price) for d in Deal.objects.filter(slug__in=ids, active=True)})

    lines, total = [], Decimal("0")
    for line in raw_lines:
        if not isinstance(line, dict) or str(line.get("id")) not in prices:
            return JsonResponse(
                {"error": "Something in your order is no longer available. Remove it and try again."}, status=400
            )
        try:
            qty = int(line.get("qty", 0))
        except (TypeError, ValueError):
            qty = 0
        if not 1 <= qty <= 20:
            return JsonResponse({"error": "Each item can be ordered 1 to 20 times."}, status=400)
        item_name, price = prices[str(line["id"])]
        lines.append({"id": line["id"], "name": item_name, "price": _money(price), "qty": qty})
        total += price * qty

    if fields:
        return _invalid(fields)

    order = Order.objects.create(name=name, pickup=pickup, lines=lines, total=total)
    return JsonResponse({"code": order.code, "total": _money(total), "lines": lines}, status=201)


@ensure_csrf_cookie
def spa(request):
    index = settings.FRONTEND_DIST / "index.html"
    if not index.exists():
        return HttpResponse(
            "The frontend isn't built yet. Run 'npm run build' in frontend/, "
            "or run 'npm run dev' there and open http://localhost:5173.",
            content_type="text/plain",
            status=503,
        )
    ga_id = os.environ.get("GA_MEASUREMENT_ID", "").strip()
    if not re.fullmatch(r"G-[A-Z0-9]{4,20}", ga_id):
        ga_id = ""
    html = index.read_text(encoding="utf-8").replace("__GA_MEASUREMENT_ID__", ga_id)
    return HttpResponse(html)
