import React from "react";
import { FaLinkedin } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-sky-900 text-white py-4 mt-12">
      <div className="container mx-auto flex justify-between items-start px-6">
        {/* Texto centrado verticalmente */}
        <p className="text-center flex-1 self-center">
          © {new Date().getFullYear()} Hecho por Cristian Muñoz
        </p>

        {/* LinkedIn a la derecha, pegado al tope */}
        <a
          href="https://www.linkedin.com/in/cristian-muñoz-mendez-11b6b0278"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-start gap-2 text-white hover:text-blue-400 transition-colors duration-300"
        >
          <FaLinkedin
            size={20}
            className="transition-transform duration-300 transform hover:scale-125 hover:animate-pulse"
          />
          LinkedIn
        </a>
      </div>
    </footer>
  );
}
