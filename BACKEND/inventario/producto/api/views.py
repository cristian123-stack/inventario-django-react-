from rest_framework import viewsets
from rest_framework.decorators import api_view, action
from rest_framework.response import Response
from django.db.models import Sum
from producto.models import Producto, Movimiento
from producto.api.serializers import ProductoSerializer, MovimientoSerializer
from django.http import HttpResponse
import pandas as pd

# -------------------------
# Producto ViewSet
# -------------------------
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer

# -------------------------
# Movimiento ViewSet
# -------------------------
class MovimientoViewSet(viewsets.ModelViewSet):
    queryset = Movimiento.objects.all()
    serializer_class = MovimientoSerializer

    # 🔹 Filtrar movimientos por producto si llega query param
    def get_queryset(self):
        queryset = super().get_queryset()
        producto_id = self.request.query_params.get("producto")
        if producto_id:
            queryset = queryset.filter(producto_id=producto_id)
        return queryset

    # 🔹 Resumen de un producto específico
    @action(detail=False, methods=["get"])
    def resumen(self, request):
        producto_id = request.GET.get("producto_id")
        if not producto_id:
            return Response({"error": "Debe enviar 'producto_id' en la URL."}, status=400)

        resumen = resumen_producto(producto_id)
        serializer = MovimientoSerializer(resumen["movimientos"], many=True)
        return Response({
            "movimientos": serializer.data,
            "total_entradas": resumen["total_entradas"],
            "total_salidas": resumen["total_salidas"],
            "stock_actual": resumen["stock_actual"]
        })

# -------------------------
# Resumen global por producto
# -------------------------
@api_view(["GET"])
def resumen_global(request):
    """
    Retorna un resumen separado por producto,
    con movimientos y totales de entradas, salidas y stock
    """
    productos = Producto.objects.all()
    resumen_global = []

    for producto in productos:
        resumen = resumen_producto(producto.id)
        resumen_global.append({
            "producto": producto.nombre,
            "total_entradas": resumen["total_entradas"],
            "total_salidas": resumen["total_salidas"],
            "stock_actual": resumen["stock_actual"],
            "movimientos": MovimientoSerializer(resumen["movimientos"], many=True).data
        })

    return Response(resumen_global)

# -------------------------
# Ventas por período
# -------------------------
@api_view(["GET"])
def ventas_por_periodo(request):
    fecha_inicio = request.GET.get("fecha_inicio")
    fecha_fin = request.GET.get("fecha_fin")

    if not fecha_inicio or not fecha_fin:
        return Response({"error": "Debe enviar 'fecha_inicio' y 'fecha_fin' en la URL."}, status=400)

    movimientos = Movimiento.objects.filter(fecha__range=[fecha_inicio, fecha_fin])

    total_ganancia = 0
    detalle = []

    # Agrupamos por producto
    productos_ids = movimientos.values_list("producto_id", flat=True).distinct()
    for pid in productos_ids:
        movimientos_producto = movimientos.filter(producto_id=pid)

        # Solo considerar las ventas (salidas)
        cantidad_vendida = movimientos_producto.filter(cantidad_cambiada__lt=0).aggregate(total=Sum("cantidad_cambiada"))["total"] or 0
        cantidad_vendida = abs(cantidad_vendida)

        if cantidad_vendida == 0:
            continue  # ignorar productos sin ventas

        producto = movimientos_producto.first().producto
        ganancia_unitaria = producto.precio_venta - producto.precio
        ganancia_total_producto = cantidad_vendida * ganancia_unitaria
        total_ganancia += ganancia_total_producto

        detalle.append({
            "producto": producto.nombre,
            "cantidad_vendida": cantidad_vendida,
            "ganancia_unitaria": ganancia_unitaria,
            "ganancia_total": ganancia_total_producto
        })

    return Response({
        "fecha_inicio": fecha_inicio,
        "fecha_fin": fecha_fin,
        "ganancia_total": total_ganancia,
        "detalle": detalle
    })

# -------------------------
# Exportar ventas a Excel
# -------------------------
@api_view(["GET"])
def exportar_ventas_excel(request):
    fecha_inicio = request.GET.get("fecha_inicio")
    fecha_fin = request.GET.get("fecha_fin")

    if not fecha_inicio or not fecha_fin:
        return Response({"error": "Debe enviar 'fecha_inicio' y 'fecha_fin' en la URL."}, status=400)

    movimientos = Movimiento.objects.filter(fecha__range=[fecha_inicio, fecha_fin])

    data = []
    productos_ids = movimientos.values_list("producto_id", flat=True).distinct()
    for pid in productos_ids:
        movimientos_producto = movimientos.filter(producto_id=pid)
        cantidad_vendida = movimientos_producto.filter(cantidad_cambiada__lt=0).aggregate(total=Sum("cantidad_cambiada"))["total"] or 0
        cantidad_vendida = abs(cantidad_vendida)

        if cantidad_vendida == 0:
            continue  # ignorar productos sin ventas

        producto = movimientos_producto.first().producto
        ganancia_unitaria = producto.precio_venta - producto.precio
        ganancia_total_producto = cantidad_vendida * ganancia_unitaria

        data.append({
            "Producto": producto.nombre,
            "Cantidad Vendida": cantidad_vendida,
            "Ganancia Unitaria": ganancia_unitaria,
            "Ganancia Total": ganancia_total_producto
        })

    if not data:
        return Response({"error": "No hay ventas en el período seleccionado."}, status=404)

    df = pd.DataFrame(data)
    response = HttpResponse(content_type='application/vnd.ms-excel')
    response['Content-Disposition'] = f'attachment; filename=ventas_{fecha_inicio}_a_{fecha_fin}.xlsx'
    df.to_excel(response, index=False)
    return response

# -------------------------
# Función resumen_producto
# -------------------------
def resumen_producto(producto_id):
    movimientos_producto = Movimiento.objects.filter(producto_id=producto_id)

    total_entradas = movimientos_producto.filter(cantidad_cambiada__gt=0).aggregate(
        total=Sum('cantidad_cambiada')
    )['total'] or 0

    total_salidas = movimientos_producto.filter(cantidad_cambiada__lt=0).aggregate(
        total=Sum('cantidad_cambiada')
    )['total'] or 0

    stock_actual = total_entradas + total_salidas  # las salidas son negativas

    return {
        "total_entradas": total_entradas,
        "total_salidas": abs(total_salidas),
        "stock_actual": stock_actual,
        "movimientos": movimientos_producto.order_by('fecha')
    }
