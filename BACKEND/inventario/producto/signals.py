from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import Producto, Movimiento
from django.utils import timezone

# -------------------------
# Movimientos al actualizar un producto existente
# -------------------------
@receiver(pre_save, sender=Producto)
def registrar_movimiento(sender, instance, **kwargs):
    if instance.pk:  # Producto ya existe
        producto_anterior = Producto.objects.get(pk=instance.pk)
        diferencia = instance.cantidad - producto_anterior.cantidad

        if diferencia != 0:
            # Si la cantidad disminuye, actualizamos la fecha de salida
            if diferencia < 0:
                instance.fecha_salida = instance.fecha_salida or timezone.now().date()

            Movimiento.objects.create(
                producto=instance,
                cantidad_cambiada=diferencia,
                observacion=f"{'Agregado' if diferencia > 0 else 'Retirado'} {abs(diferencia)} unidades"
            )

# -------------------------
# Movimientos al crear un producto nuevo (versión segura)
# -------------------------
@receiver(post_save, sender=Producto)
def movimiento_inicial(sender, instance, created, **kwargs):
    if created and instance.cantidad > 0:
        # Crear movimiento inicial solo si NO existe para este producto
        movimiento, created_mov = Movimiento.objects.get_or_create(
            producto=instance,
            observacion="Ingreso inicial",
            defaults={'cantidad_cambiada': instance.cantidad}
        )
        # Si ya existía, no hace nada
