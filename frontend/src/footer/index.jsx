import React from 'react'
import Reveal from '@/motion/Reveal'

export default function Footer() {
  return (
    <Reveal as="footer" className="border-t border-gray-100 pt-6 text-center text-sm text-gray-500">
      Official portfolio of{' '}
      <a
        href="https://www.instagram.com/justgetajobprachi/"
        target="_blank"
        rel="noopener noreferrer"
        className="sweep text-gray-900 transition-opacity duration-300 hover:opacity-70"
      >
        Prachi Priyadarshini
      </a>
    </Reveal>
  )
}
