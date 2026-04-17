import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import MapSimulator from './components/MapSimulator'

export default function App() {
  return (
    <BrowserRouter>
      <div className="grain min-h-screen bg-[#0A0E1A]">
        {/* Background mesh */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <div
            className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-10"
            style={{
              background: 'radial-gradient(circle, #C9A84C 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute top-1/2 -right-60 w-[500px] h-[500px] rounded-full opacity-5"
            style={{
              background: 'radial-gradient(circle, #C9A84C 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute -bottom-20 left-1/3 w-80 h-80 rounded-full opacity-5"
            style={{
              background: 'radial-gradient(circle, #C9A84C 0%, transparent 70%)',
            }}
          />
          {/* Grid lines */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#C9A84C" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/map-simulator" element={<MapSimulator standalone />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}