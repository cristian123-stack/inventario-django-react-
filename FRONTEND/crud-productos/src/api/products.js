import axios from 'axios';

// API para productos y movimientos
const productsApi = axios.create({
  baseURL: "http://127.0.0.1:8000/api/producto/",
});

// Productos
export const getProducts = () => productsApi.get("/");
export const getProduct = (id) => productsApi.get(`/${id}/`);
export const createProduct = (product) => productsApi.post("/", product);
export const updateProduct = (id, product) => productsApi.put(`/${id}/`, product);
export const deleteProduct = (id) => productsApi.delete(`/${id}/`);

// Movimientos
export const getMovimientos = (productoId) =>
  productsApi.get(`/movimiento/?producto=${productoId}`);

// Resumen de un producto (entradas, salidas, stock)
export const getResumenProducto = (productoId) =>
  productsApi.get(`/movimiento/resumen/?producto=${productoId}`);

// API de ventas por período
const ventasApi = axios.create({
  baseURL: "http://127.0.0.1:8000/api/ventas/",
});

export const getVentasPorPeriodo = (fecha_inicio, fecha_fin) =>
  ventasApi.get(`?fecha_inicio=${fecha_inicio}&fecha_fin=${fecha_fin}`);

export const descargarExcelVentas = (fecha_inicio, fecha_fin) =>
  ventasApi.get(`exportar/?fecha_inicio=${fecha_inicio}&fecha_fin=${fecha_fin}`, {
    responseType: 'blob', // importante para archivos binarios
  });
