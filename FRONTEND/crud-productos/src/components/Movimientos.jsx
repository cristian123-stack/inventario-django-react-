import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function Movimientos() {
  const { id } = useParams();
  const [movimientos, setMovimientos] = useState([]);
  const [producto, setProducto] = useState(null);
  const navigate = useNavigate();

  const loadMovimientos = async () => {
    try {
      const productoRes = await axios.get(`http://127.0.0.1:8000/api/producto/${id}/`);
      setProducto(productoRes.data);

      const movimientosRes = await axios.get(`http://127.0.0.1:8000/api/movimiento/?producto=${id}`);
      setMovimientos(movimientosRes.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadMovimientos();
  }, [id]);

  // Resumen de ingresos y salidas
  const totalEntradas = movimientos
    .filter(m => m.cantidad_cambiada > 0)
    .reduce((sum, m) => sum + m.cantidad_cambiada, 0);
  const totalSalidas = movimientos
    .filter(m => m.cantidad_cambiada < 0)
    .reduce((sum, m) => sum + Math.abs(m.cantidad_cambiada), 0);

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6 bg-white rounded-2xl shadow-lg">
      <h1 className="text-3xl font-bold text-center text-sky-900 mb-6">
        Movimientos de {producto?.nombre}
      </h1>

      {movimientos.length === 0 ? (
        <p className="text-center text-gray-500">No hay movimientos registrados.</p>
      ) : (
        <div className="space-y-4">
          {movimientos.map((m) => (
            <div
              key={m.id}
              className={`p-4 rounded-lg shadow flex justify-between items-center ${
                m.cantidad_cambiada > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              <div>
                <p className="font-semibold">{m.cantidad_cambiada > 0 ? "Ingreso" : "Salida"}: {m.cantidad_cambiada}</p>
                <p className="text-sm">{m.observacion || "-"}</p>
              </div>
              <p className="text-sm">{new Date(m.fecha).toLocaleString()}</p>
            </div>
          ))}

          <div className="mt-6 p-4 bg-sky-50 rounded-lg shadow">
            <h2 className="font-bold text-xl mb-2">Resumen</h2>
            <p className="text-green-700 font-semibold">Total Entradas: {totalEntradas}</p>
            <p className="text-red-700 font-semibold">Total Salidas: {totalSalidas}</p>
            <p className="text-gray-800 font-semibold">
              Stock Actual: {producto?.cantidad}
            </p>
          </div>
        </div>
      )}

      <div className="flex justify-center mt-6">
        <button
          className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          onClick={() => navigate("/")}
        >
          Volver al listado
        </button>
      </div>
    </div>
  );
}