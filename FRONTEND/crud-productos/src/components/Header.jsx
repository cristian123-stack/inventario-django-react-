import { Link } from "react-router-dom";
import { SiReact, SiDjango } from "react-icons/si";

export default function Header() {
  return (
    <nav className="w-full bg-blue-600 text-white shadow-md sticky top-0 z-50">
      <div className="flex justify-between items-center w-full px-4 sm:px-8 py-4">
        {/* Título con íconos */}
        <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
          <SiReact size={28} className="text-cyan-400 animate-spin-slow" />
          Inventario React + Django
          <SiDjango size={28} className="text-green-600" />
        </Link>

        {/* Botones de navegación */}
        <div className="flex items-center gap-4">
          <Link
            to="/ventas"
            className="bg-white text-blue-600 font-bold py-2 px-4 rounded hover:bg-gray-200 transition"
          >
            Ventas
          </Link>

          <Link
            to="/nuevo-producto"
            className="bg-white text-blue-600 font-bold py-2 px-4 rounded hover:bg-gray-200 transition"
          >
            Nuevo Producto
          </Link>
        </div>
      </div>
    </nav>
  );
}
