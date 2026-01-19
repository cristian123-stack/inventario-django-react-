import { useState, useEffect } from "react";
import { getProducts, deleteProduct } from "../api/products";
import { useNavigate } from "react-router-dom";
import { FiEdit, FiTrash2, FiBarChart2 } from "react-icons/fi";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const navigate = useNavigate();

  const loadProducts = async () => {
    const response = await getProducts();
    setProducts(response.data);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const openModal = (product) => {
    setSelectedProduct(product);
    setModalOpen(true);
    setTimeout(() => setModalVisible(true), 10);
  };

  const closeModal = () => {
    setModalVisible(false);
    setTimeout(() => {
      setModalOpen(false);
      setSelectedProduct(null);
    }, 300);
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    try {
      await deleteProduct(selectedProduct.id);
      loadProducts();
      closeModal();
    } catch (error) {
      console.error("Error al eliminar el producto:", error);
    }
  };

  const filteredProducts = products.filter((product) =>
    product.nombre.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mt-8 px-6">
      <h1 className="text-4xl font-bold text-sky-900 mb-6 text-center">
        Productos Disponibles
      </h1>

      <div className="flex justify-center mb-8">
        <input
          type="text"
          placeholder="Buscar producto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-1/2 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-gradient-to-b from-white to-sky-50 border border-gray-200 rounded-2xl shadow-lg p-6 transform transition duration-300 hover:shadow-2xl hover:scale-105"
          >
            <h2 className="text-xl font-semibold text-sky-900 mb-2 text-center">
              {product.nombre}
            </h2>

            <p className="text-gray-700 font-medium mb-1 text-center">
              💰 Compra:{" "}
              <span className="font-bold text-green-600">
                ${product.precio}
              </span>
            </p>

            <p className="text-gray-700 font-medium mb-1 text-center">
              💵 Venta:{" "}
              <span className="font-bold text-blue-600">
                ${product.precio_venta}
              </span>
            </p>

            <p className="text-gray-700 font-medium mb-1 text-center">
              📦 Cantidad:{" "}
              <span className="font-bold text-purple-600">
                {product.cantidad}
              </span>
            </p>

            <p className="text-gray-600 mb-1 text-center">
              🟢 Ingreso: {product.fecha_ingreso}
            </p>
            <p className="text-gray-600 mb-4 text-center">
              🔴 Salida: {product.fecha_salida || "-"}
            </p>

            <p className="text-gray-600 mb-4 text-center">
              {product.descripcion}
            </p>

            <div className="flex justify-center gap-4 mt-4 flex-wrap">
              <button
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition"
                onClick={() => navigate(`/editar-producto/${product.id}`)}
              >
                <FiEdit /> Editar
              </button>
              <button
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition"
                onClick={() => openModal(product)}
              >
                <FiTrash2 /> Eliminar
              </button>
              <button
                className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition"
                onClick={() => navigate(`/movimientos/${product.id}`)}
              >
                <FiBarChart2 /> Movimientos
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de confirmación */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div
            className={`absolute inset-0 backdrop-blur-sm transition-opacity duration-300 ${
              modalVisible ? "opacity-100" : "opacity-0"
            }`}
            onClick={closeModal}
          ></div>

          <div
            className={`relative bg-white rounded-lg shadow-xl p-6 w-96 transform transition-all duration-300 z-10 ${
              modalVisible ? "scale-100 opacity-100" : "scale-95 opacity-0"
            }`}
          >
            <h3 className="text-xl font-bold mb-4">¿Estás seguro?</h3>
            <p className="mb-6">
              ¿Deseas eliminar el producto{" "}
              <strong>{selectedProduct?.nombre}</strong>?
            </p>
            <div className="flex justify-end gap-4">
              <button
                className="bg-gray-300 text-gray-800 py-2 px-4 rounded hover:bg-gray-400 transition"
                onClick={closeModal}
              >
                Cancelar
              </button>
              <button
                className="bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700 transition"
                onClick={handleDelete}
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
