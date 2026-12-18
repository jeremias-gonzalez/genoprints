import React from 'react'
import ReactDOM from 'react-dom/client'
import { HeroUIProvider } from "@heroui/react"
import { Toaster } from 'sonner'
import { CartProvider } from './components/CartContext'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HeroUIProvider>
      <CartProvider>
        <div className="light text-foreground bg-white font-sans">
          <App />
          <Toaster position="bottom-right" richColors />
        </div>
      </CartProvider>
    </HeroUIProvider>
  </React.StrictMode>,
)
