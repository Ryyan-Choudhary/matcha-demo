from decimal import Decimal

from django.db import migrations

MENU = [
    # slug, name, category, description, price, tags, featured
    ("usucha", "Usucha", "ceremonial", "A thin, frothy bowl of ceremonial matcha from Uji, whisked as you watch.", "6.50", "Vegan", True),
    ("koicha", "Koicha", "ceremonial", "Twice the tea, half the water. Thick, sweet and very smooth.", "9.00", "Vegan", False),
    ("uji-flight", "Uji flight", "ceremonial", "Three small bowls from three farms, served side by side.", "14.00", "Vegan", True),
    ("matcha-latte", "Matcha latte", "lattes", "Ceremonial matcha over steamed oat milk.", "5.75", "Hot or iced", False),
    ("strawberry-matcha", "Strawberry matcha latte", "lattes", "House strawberry purée, cold milk and a matcha float.", "6.75", "Iced", True),
    ("hojicha-latte", "Hojicha latte", "lattes", "Roasted green tea with steamed milk. Toasty and low in caffeine.", "5.50", "Low caffeine", False),
    ("coconut-cloud", "Coconut cloud", "lattes", "Matcha and coconut milk under whipped coconut cream.", "6.50", "Vegan, Iced", False),
    ("black-sesame", "Black sesame matcha latte", "seasonal", "Roasted black sesame paste, matcha and warm milk.", "6.75", "Contains sesame", False),
    ("kinako-oat", "Kinako oat matcha", "seasonal", "Toasted soybean flour and brown sugar syrup with oat milk.", "6.50", "Vegan", False),
    ("yuzu-hot", "Hot yuzu matcha", "seasonal", "Yuzu honey, hot water and a matcha shot. Bright and warming.", "6.25", "Hot", False),
    ("basque-cheesecake", "Matcha basque cheesecake", "sweets", "Burnt on top, soft in the middle, made with culinary matcha.", "7.00", "Contains dairy, Contains egg", False),
    ("warabi-mochi", "Warabi mochi", "sweets", "Bracken starch jelly dusted with kinako and black sugar syrup.", "5.50", "Vegan", False),
    ("shortbread", "Matcha shortbread", "sweets", "Three buttery fingers, baked here each morning.", "4.25", "Contains dairy, Contains gluten", False),
    ("hojicha-softserve", "Hojicha soft serve", "sweets", "Roasted tea soft serve in a cup or cone.", "5.00", "Contains dairy", False),
    ("ceremonial-tin", "Ceremonial matcha, 30 g", "retail", "The same Uji tea we whisk behind the bar. About 15 bowls.", "28.00", "", False),
    ("chasen", "Bamboo chasen", "retail", "A 100-prong whisk, hand cut from a single piece of bamboo.", "24.00", "", False),
    ("chawan", "Chawan bowl", "retail", "A wide, hand-thrown bowl with room to whisk.", "38.00", "", False),
]

DEALS = [
    ("morning-set", "Weekday morning set", "Start the day slowly at the counter.", "An usucha and a matcha shortbread", "9.00", "10.75", "Tuesday to Friday, before 11 am"),
    ("latte-pair", "Two lattes, one price", "Bring a friend, or have both.", "Any two lattes", "10.00", "11.50", "Every day"),
    ("winter-pair", "Winter pairing", "Our two favourite things this season.", "A black sesame matcha latte and warabi mochi", "10.50", "12.25", "Until 28 February"),
    ("starter-kit", "Home starter kit", "Everything you need to whisk at home.", "A 30 g ceremonial tin and a bamboo chasen", "45.00", "52.00", "While stocks last"),
]


def seed(apps, schema_editor):
    MenuItem = apps.get_model("shop", "MenuItem")
    Deal = apps.get_model("shop", "Deal")
    for i, (slug, name, cat, desc, price, tags, featured) in enumerate(MENU):
        MenuItem.objects.update_or_create(
            slug=slug,
            defaults=dict(name=name, category=cat, description=desc, price=Decimal(price), tags=tags, featured=featured, sort=i),
        )
    for i, (slug, name, desc, includes, price, was, valid) in enumerate(DEALS):
        Deal.objects.update_or_create(
            slug=slug,
            defaults=dict(name=name, description=desc, includes=includes, price=Decimal(price), was_price=Decimal(was), valid=valid, sort=i),
        )


def unseed(apps, schema_editor):
    apps.get_model("shop", "MenuItem").objects.filter(slug__in=[m[0] for m in MENU]).delete()
    apps.get_model("shop", "Deal").objects.filter(slug__in=[d[0] for d in DEALS]).delete()


class Migration(migrations.Migration):
    dependencies = [("shop", "0001_initial")]
    operations = [migrations.RunPython(seed, unseed)]
