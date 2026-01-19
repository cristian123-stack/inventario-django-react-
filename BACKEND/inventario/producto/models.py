from django.db import models

class Producto(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    precio = models.PositiveIntegerField()
    descripcion = models.TextField()
    cantidad = models.PositiveIntegerField(default=0)
    fecha_ingreso = models.DateField()  # la asigna el usuario
    fecha_salida = models.DateField(null=True, blank=True)  # se actualiza al modificar
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)
    precio_venta = models.PositiveIntegerField(default=0)

    def __str__(self):
        return self.nombre


class Movimiento(models.Model):
    producto = models.ForeignKey(Producto, on_delete=models.CASCADE, related_name="movimientos")
    cantidad_cambiada = models.IntegerField()
    observacion = models.CharField(max_length=255, blank=True, null=True)
    fecha = models.DateTimeField(auto_now_add=True)  # fecha del movimiento

    def __str__(self):
        return f"{self.producto.nombre} - {self.cantidad_cambiada}"
