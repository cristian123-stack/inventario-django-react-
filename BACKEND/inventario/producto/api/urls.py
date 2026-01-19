from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import ProductoViewSet, MovimientoViewSet, ventas_por_periodo, exportar_ventas_excel

router = DefaultRouter()
router.register('producto', ProductoViewSet, basename='producto')
router.register('movimiento', MovimientoViewSet, basename='movimiento')

urlpatterns = [
    path('ventas/', ventas_por_periodo, name='ventas-por-periodo'),
    path('ventas/exportar/', exportar_ventas_excel, name='ventas-exportar'),
]

urlpatterns += router.urls
