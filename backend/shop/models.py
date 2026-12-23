from django.db import models


class MenuItem(models.Model):
    CATEGORIES = [
        ("ceremonial", "Ceremonial bowls"),
        ("lattes", "Lattes"),
        ("seasonal", "Winter specials"),
        ("sweets", "Sweets"),
        ("retail", "Take home"),
    ]

    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=80)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    description = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    tags = models.CharField(max_length=120, blank=True, help_text="Comma separated")
    featured = models.BooleanField(default=False)
    available = models.BooleanField(default=True)
    sort = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort", "name"]

    def __str__(self):
        return self.name


class Deal(models.Model):
    slug = models.SlugField(unique=True)
    name = models.CharField(max_length=80)
    description = models.CharField(max_length=200)
    includes = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    was_price = models.DecimalField(max_digits=6, decimal_places=2)
    valid = models.CharField(max_length=80)
    active = models.BooleanField(default=True)
    sort = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort"]

    def __str__(self):
        return self.name


class Reservation(models.Model):
    SEATING = [("counter", "At the counter"), ("tearoom", "Tea room")]

    name = models.CharField(max_length=80)
    email = models.EmailField()
    date = models.DateField()
    time = models.TimeField()
    party_size = models.PositiveSmallIntegerField()
    seating = models.CharField(max_length=10, choices=SEATING)
    notes = models.CharField(max_length=300, blank=True)
    created = models.DateTimeField(auto_now_add=True)

    @property
    def code(self):
        return f"R-{1000 + self.pk}"

    def __str__(self):
        return f"{self.code} {self.date} {self.time}"


class MembershipSignup(models.Model):
    TIERS = [("leaf", "Leaf"), ("weekly", "Weekly"), ("daily", "Daily")]

    name = models.CharField(max_length=80)
    email = models.EmailField()
    tier = models.CharField(max_length=10, choices=TIERS)
    created = models.DateTimeField(auto_now_add=True)

    @property
    def code(self):
        return f"M-{1000 + self.pk}"

    def __str__(self):
        return f"{self.code} {self.tier}"


class Order(models.Model):
    name = models.CharField(max_length=80)
    pickup = models.CharField(max_length=20)
    lines = models.JSONField()
    total = models.DecimalField(max_digits=8, decimal_places=2)
    created = models.DateTimeField(auto_now_add=True)

    @property
    def code(self):
        return f"CH-{1000 + self.pk}"

    def __str__(self):
        return f"{self.code} {self.total}"
