import React, { useState, useEffect } from 'react';
import Header from '@/components/ui/Header'; // Importa o componente Header

const WordTips = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header Component */}
      <Header />

      {/* Main Content */}
      <main className="pt-20">
        {/* Banner Section */}
        <div className="relative h-48 flex items-center justify-center text-white" style={{ backgroundColor: '#6DCCA3' }}>
          <h2 className="text-3xl font-bold">Word Tips</h2>
        </div>

        {/* Page Content */}
        <div className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-gray-800 mb-8 leading-relaxed">
            On this page, we present useful words and expressions for caregivers to communicate with immigrant elderly individuals
            in various everyday situations (feeding, hygiene, dressing, etc.). In the future, we may include simplified translations,
            phonetics, and search functionality.
          </p>

          <div className="space-y-8">
            {/* Personal Hygiene */}
            <div>
              <h3 className="text-2xl font-semibold text-green-700 mb-2">1. Personal Hygiene & Grooming</h3>
              <ul className="list-disc list-inside text-gray-800 space-y-1">
                <li>Shower</li>
                <li>Wash</li>
                <li>Clean</li>
                <li>Soap</li>
                <li>Shampoo</li>
              </ul>
            </div>

            {/* Dressing */}
            <div>
              <h3 className="text-2xl font-semibold text-green-700 mb-2">2. Dressing & Clothing</h3>
              <ul className="list-disc list-inside text-gray-800 space-y-1">
                <li>Change clothes</li>
                <li>Put on</li>
                <li>Take off</li>
                <li>Warm clothes</li>
                <li>Comfortable clothes</li>
              </ul>
            </div>

            {/* Add more sections as needed */}
          </div>
        </div>
      </main>
    </div>
  );
};

export default WordTips;