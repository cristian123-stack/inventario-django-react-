import React, { useState, useEffect } from "react";
import { createProduct, getProduct, updateProduct } from "../api/products";
import { useNavigate, useParams } from "react-router-dom";

export default function ProductForm() {
  const [product, setProduct] = useState({
    nombre: "",
    precio: 0,
    precio_venta: 0,
    cantidad: 0,
    descripcion: "",
    fecha_ingreso: "",
    fecha_salida: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // <-- Nuevo estado para errores
  const navigate = useNavigate();
  const params = useParams();

  useEffect(() => {
    const loadProduct = async () => {
      if (params.id) {
        setLoading(true);
        const response = await getProduct(params.id);
        setProduct(response.data);
        setLoading(false);
      }
    };
    loadProduct();
  }, [params.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const parsedValue =
      name === "precio" || name === "precio_venta" || name === "cantidad"
        ? parseInt(value)
        : value;
    setProduct((prev) => ({ ...prev, [name]: parsedValue }));
    setError(""); // limpiar error cuando se cambia algo
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!product.descripcion.trim()) {
      setError("La descripción es obligatoria.");
      return;
    }

    setLoading(true);
    try {
      if (params.id) {
        await updateProduct(params.id, product);
      } else {
        await createProduct(product);
        setProduct({
          nombre: "",
          precio: 0,
          precio_venta: 0,
          cantidad: 0,
          descripcion: "",
          fecha_ingreso: "",
          fecha_salida: "",
        });
      }
      navigate("/");
    } catch (err) {
      // Manejar error de nombre duplicado
      if (err.response?.data?.nombre) {
        setError("Ya existe un producto con ese nombre.");
      } else {
        setError("Error al guardar el producto. Intenta nuevamente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-8 p-6 bg-white rounded-2xl shadow-lg">
      <h1 className="text-2xl font-bold text-center text-sky-900 mb-6">
        {params.id ? "Editar Producto" : "Nuevo Producto"}
      </h1>

      {loading && <p className="text-center text-gray-500">Cargando...</p>}

      {error && (
        <p className="text-red-600 font-semibold text-center mb-4">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-semibold mb-1">Nombre</label>
          <input
            type="text"
            name="nombre"
            value={product.nombre}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Precio de Compra</label>
          <input
            type="number"
            min="0"
            name="precio"
            value={product.precio}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Precio de Venta</label>
          <input
            type="number"
            min="0"
            name="precio_venta"
            value={product.precio_venta}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Cantidad</label>
          <input
            type="number"
            min="0"
            name="cantidad"
            value={product.cantidad}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Fecha de Ingreso</label>
          <input
            type="date"
            name="fecha_ingreso"
            value={product.fecha_ingreso}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Fecha de Salida</label>
          <input
            type="date"
            name="fecha_salida"
            value={product.fecha_salida}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div>
          <label className="block font-semibold mb-1">Descripción</label>
          <textarea
            name="descripcion"
            value={product.descripcion}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>

        <div className="flex justify-end gap-4 mt-4">
          <button
            type="button"
            onClick={() =>
              setProduct({
                nombre: "",
                precio: 0,
                precio_venta: 0,
                cantidad: 0,
                descripcion: "",
                fecha_ingreso: "",
                fecha_salida: "",
              })
            }
            className="bg-gray-300 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-400 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={loading || !product.descripcion.trim()}
            className={`bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition ${
              loading || !product.descripcion.trim() ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            Guardar
          </button>
        </div>
      </form>
    </div>
  );
}
