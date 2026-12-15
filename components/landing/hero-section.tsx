"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Search, BarChart3, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const heroImages = [
  "/im1.jpeg",
  "/im2.jpeg",
  "/im3.jpeg"
]

export function HeroSection() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length)
    }, 5000) // Change toutes les 5 secondes

    return () => clearInterval(interval)
  }, [])

  const nextImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex + 1) % heroImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prevIndex) => (prevIndex - 1 + heroImages.length) % heroImages.length)
  }

  return (
    <section className="relative h-screen min-h-[700px] overflow-hidden">
      {/* Background Image Carousel */}
      <div className="absolute inset-0">
        {heroImages.map((image, index) => (
          <div
            key={image}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentImageIndex ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={image}
              alt={`Hero image ${index + 1}`}
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />



      {/* Content */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 lg:px-8 pt-16">
        <div className="mx-auto max-w-4xl text-center">
          {/* Drapeau RCA */}
          <div className="mb-8">
            <img
              src="/drapeau-rca-full.png"
              alt="Drapeau de la RCA"
              className="h-20 w-auto mx-auto lg:h-24"
            />
          </div>

          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
            <Search className="h-4 w-4" />
            Plateforme officielle et sécurisée
          </div>

          {/* Title */}
          <h1 className="text-balance mb-4 text-5xl font-bold leading-tight tracking-tight text-white lg:text-7xl">
            Excellence Académique
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mb-8 max-w-2xl text-pretty text-xl leading-relaxed text-white/90 lg:text-2xl">
            Bâtissons l'avenir avec passion
          </p>

          {/* Buttons */}
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/consultation">
              <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90">
                Commencer
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/statistiques">
              <Button size="lg" variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10">
                En savoir plus
              </Button>
            </Link>
          </div>

          {/* Carousel Navigation */}
          <div className="mt-12 flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              className="border-white/30 bg-transparent text-white hover:bg-white/10"
              onClick={prevImage}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <div className="flex gap-2">
              {heroImages.map((_, index) => (
                <button
                  key={index}
                  className={`h-2 w-2 rounded-full transition-all ${
                    index === currentImageIndex ? "bg-white w-8" : "bg-white/30"
                  }`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
            <Button
              variant="outline"
              size="icon"
              className="border-white/30 bg-transparent text-white hover:bg-white/10"
              onClick={nextImage}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
