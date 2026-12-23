from django.contrib import admin
from django.urls import include, path, re_path

from shop.views import spa

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("shop.urls")),
    # Every other path is a page of the React app.
    re_path(r"^(?!api/|admin/|assets/).*$", spa),
]
