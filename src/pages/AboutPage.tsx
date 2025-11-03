import { useState, useEffect } from "react";
import Header from "@/components/ui/Header"; // Importa o componente Header
import marinaPhoto from '@/assets/marina_tome.png';
import { getUser } from "@/services/userService"; // Importa a função para obter o usuário
import { User } from "@/types/User"; // Importa a interface User
import linkedinIcon from '@/assets/linkedin.png'; // Importa o ícone do LinkedIn 


const AboutUs = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header Component */}
      <Header />

      {/* Main Content */}
      <main className="pt-20">
        {/* Banner Section */}
        <div
          className="relative h-48 flex items-center justify-center text-white"
          style={{ backgroundColor: "#6DCCA3" }}
        >
          <h2 className="text-3xl font-bold">ABOUT US</h2>
        </div>

        {/* Page Content */}
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row gap-6 md:gap-10">
            {/* Psychologist Photo */}
            <img
              src={marinaPhoto}
              alt="Photo of Marina Thomé"
              className="w-48 h-48 object-cover rounded-md self-center md:self-start"
            />

            {/* Text Content */}
            <div className="flex-1">
              <h3
                className="border-b border-gray-300 pb-2 text-left"
                style={{
                  fontFamily: "'Raleway', sans-serif",
                  fontSize: "35px",
                  color: "#6DCCA3",
                }}
              >
                Background
              </h3>

              <p className="text-gray-800 mb-4 leading-relaxed">
                Marina Thomé has always been passionate about people and decided
                to study psychology to make a meaningful contribution in the
                best possible way...
              </p>

              <h3
                className="border-b border-gray-300 pb-2 text-left"
                style={{
                  fontFamily: "'Raleway', sans-serif",
                  fontSize: "34px",
                  color: "#6DCCA3",
                }}
              >
                Education
              </h3>

              <ul className="list-disc list-inside text-gray-800 space-y-1">
                <li>
                  Bachelor in Psychology from Mackenzie Presbyterian University
                  (SP, Brazil)
                </li>
                <li>
                  Specialist in Clinical Neuropsychology from Centro
                  Sul-Brasileiro de Pesquisa, Extensão e Pós-Graduação (SP,
                  Brazil)...
                </li>
                <li>
                  Master in Dementia Sciences from the University of Wollongong
                  (NSW, Australia)
                </li>
              </ul>

                <div className="inline-flex items-center space-x-2 mt-3">
                <img
                  src={linkedinIcon}
                  alt="LinkedIn Logo"
                  className="w-4 h-4 object-cover"
                />
                <a
                  href="https://www.linkedin.com/in/marina-thome-37630a308/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  Join my network
                </a>
                </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-10 border-t pt-5 text-center text-sm text-gray-500">
            PrimordialMente Clinic - by Marina Thomé — CRP: 06/159517
            <br />
            Contact: neuropsi.marina@primordial.com.br — Tel: (11) 99915-5515
          </div>
        </div>
      </main>
    </div>
  );
};

export default AboutUs;
