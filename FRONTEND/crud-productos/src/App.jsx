import { BrowserRouter, Route, Routes } from "react-router-dom";  
import ProductList from "./components/ProductList";
import Header from "./components/Header";
import ProductForm from "./components/ProductForm";
import Footer from "./components/Footer"; 
import Movimientos from "./components/Movimientos"; // <-- importamos Movimientos
import Ventas from "./components/Ventas"; // <-- importamos Ventas

function App() {
  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen">
        <Header /> 
        <main className="flex-1 container mx-auto mt-4">
          <Routes>
            <Route path="/" element={<ProductList />} />
            <Route path="/nuevo-producto" element={<ProductForm />} />
            <Route path="/editar-producto/:id" element={<ProductForm />} />
            <Route path="/movimientos/:id" element={<Movimientos />} /> 
            <Route path="/ventas" element={<Ventas />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
