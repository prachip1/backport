import React from 'react'
import { SignedIn, UserButton, useAuth } from "@clerk/clerk-react";
import { useNavigate } from 'react-router-dom';
import { useScrollProgress } from '@/motion/useScrollProgress';

export default function Authenticate() {
  const { isSignedIn } = useAuth();
  const { progress, scrolled } = useScrollProgress();

  const navigate = useNavigate()

  const addContent = () => {
    navigate('/add-contents')
  }

  const goHome = () => {
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  }

  return (
    <div
      className={`sticky top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-white/75 backdrop-blur-xl border-b border-gray-100 shadow-[0_1px_20px_-12px_rgba(17,24,39,0.35)]'
          : 'bg-transparent border-b border-transparent'
      }`}
      style={{ transitionTimingFunction: 'var(--ease-out-expo)' }}
    >
      {/* reading progress */}
      <div
        className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gray-900"
        style={{
          transform: `scaleX(${progress})`,
          opacity: scrolled ? 1 : 0,
          transition: 'transform 0.12s linear, opacity 0.4s var(--ease-smooth)',
        }}
      />

      <div
        className={`flex justify-between items-center w-full px-6 sm:px-8 transition-all duration-500 ${
          scrolled ? 'py-3' : 'py-6'
        }`}
        style={{ transitionTimingFunction: 'var(--ease-out-expo)' }}
      >
        <div className='flex items-center gap-4'>
          <button
            onClick={goHome}
            className='group relative font-semibold tracking-tight text-gray-900 transition-transform duration-300 hover:-translate-y-0.5 active:translate-y-0'
            style={{ transitionTimingFunction: 'var(--ease-spring)' }}
          >
            <span className="sweep">PRACHI.</span>
          </button>

          {isSignedIn && (
            <button
              onClick={addContent}
              className='bg-gray-800 px-3 py-1.5 text-sm rounded-md text-gray-100 transition-all duration-300 hover:bg-gray-900 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-gray-900/15 active:translate-y-0 active:scale-[0.98]'
              style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            >
              Add Contents
            </button>
          )}
        </div>

        <SignedIn>
          <UserButton />
        </SignedIn>
      </div>
    </div>
  )
}
