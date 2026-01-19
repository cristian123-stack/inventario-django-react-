import React, { useState } from "react";
import { getVentasPorPeriodo } from "../api/products";
import { saveAs } from "file-saver";
import ExcelJS from "exceljs";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function Ventas() {
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [gananciaTotal, setGananciaTotal] = useState(0);
  const [detalle, setDetalle] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const consultarVentas = async () => {
    if (!fechaInicio || !fechaFin) {
      setError("Debes seleccionar fecha de inicio y fecha de fin.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await getVentasPorPeriodo(fechaInicio, fechaFin);
      setGananciaTotal(response.data.ganancia_total);
      setDetalle(response.data.detalle);
    } catch (err) {
      console.error(err);
      setError("Error al consultar ventas.");
      setGananciaTotal(0);
      setDetalle([]);
    }
    setLoading(false);
  };

  const exportarExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Ventas");

    // Encabezados
    worksheet.columns = [
      { header: "Producto", key: "producto", width: 25 },
      { header: "Cantidad Vendida", key: "cantidad_vendida", width: 20 },
      { header: "Ganancia Unitaria", key: "ganancia_unitaria", width: 20 },
      { header: "Ganancia Total", key: "ganancia_total", width: 20 },
    ];

    // Filas de detalle
    detalle.forEach((item) => {
      worksheet.addRow({
        producto: item.producto,
        cantidad_vendida: item.cantidad_vendida,
        ganancia_unitaria: item.ganancia_unitaria,
        ganancia_total: item.ganancia_total,
      });
    });

    // Crear archivo
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    saveAs(blob, `ventas_${fechaInicio}_a_${fechaFin}.xlsx`);
  };

  // Datos para gráfico de torta
  const pieData = detalle.map((item) => ({
    name: item.producto,
    value: item.cantidad_vendida,
  }));
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AA336A"];

  return (
    <div className="max-w-4xl mx-auto mt-8 p-6 bg-white rounded-2xl shadow-lg">
      <h1 className="text-2xl font-bold text-center text-sky-900 mb-6">
        Ventas por Período
      </h1>

      <div className="flex flex-col sm:flex-row gap-4 justify-center mb-6">
        <div>
          <label className="block font-semibold mb-1">Fecha Inicio</label>
          <input
            type="date"
            value={fechaInicio}
            onChange={(e) => setFechaInicio(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">Fecha Fin</label>
          <input
            type="date"
            value={fechaFin}
            onChange={(e) => setFechaFin(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow"
          />
        </div>
        <button
          onClick={consultarVentas}
          className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition mt-4 sm:mt-6"
        >
          Consultar
        </button>
        {detalle.length > 0 && (
          <button
            onClick={exportarExcel}
            className="bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition mt-4 sm:mt-6"
          >
            Exportar Excel
          </button>
        )}
      </div>

      {error && <p className="text-red-600 text-center mb-4">{error}</p>}

      {loading ? (
        <p className="text-center text-gray-500">Cargando...</p>
      ) : (
        <>
          <div className="text-center mb-6">
            <span className="font-bold text-lg">Ganancia Total: </span>
            <span className="text-green-600 font-bold text-lg">${gananciaTotal}</span>
          </div>

          {detalle.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-6">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-sky-100">
                    <th className="border px-4 py-2">Producto</th>
                    <th className="border px-4 py-2">Cantidad Vendida</th>
                    <th className="border px-4 py-2">Ganancia Unitaria</th>
                    <th className="border px-4 py-2">Ganancia Total</th>
                  </tr>
                </thead>
                <tbody>
                  {detalle.map((item, index) => (
                    <tr key={index} className="text-center">
                      <td className="border px-4 py-2">{item.producto}</td>
                      <td className="border px-4 py-2">{item.cantidad_vendida}</td>
                      <td className="border px-4 py-2">${item.ganancia_unitaria}</td>
                      <td className="border px-4 py-2">${item.ganancia_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <ResponsiveContainer width={300} height={300}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
