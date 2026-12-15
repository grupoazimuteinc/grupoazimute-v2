"use client";

import BitrixForm from "./BitrixForm";
import { useBitrixModal } from "./BitrixModalContext";

export default function BitrixFormModal() {
  // Só o modal: ele é aberto pelo WhatsApp do header (useBitrixModal().openModal).
  const { isOpen, closeModal } = useBitrixModal();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-[9999]"
          onClick={closeModal}
        >
          <div
            className="bg-white p-6 rounded shadow-lg w-full max-w-lg relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              &times;
            </button>

            <h2 className="text-xl font-semibold mb-4">Formulário de Contato</h2>
            <BitrixForm />
          </div>
        </div>
      )}
    </>
  );
}
