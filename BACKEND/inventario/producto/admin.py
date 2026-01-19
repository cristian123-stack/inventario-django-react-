from django.contrib import admin
from .models import Producto, Movimiento

@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ("nombre", "cantidad", "precio", "fecha_ingreso", "fecha_salida")
    search_fields = ("nombre",)
    list_filter = ("fecha_ingreso", "fecha_salida")

@admin.register(Movimiento)
class MovimientoAdmin(admin.ModelAdmin):
    list_display = ("producto", "cantidad_cambiada", "observacion", "fecha")
    search_fields = ("producto__nombre",)
    list_filter = ("fecha",)
