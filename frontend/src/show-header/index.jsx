import React from 'react'
import { SocialIcon } from 'react-social-icons'
import Reveal from '@/motion/Reveal'
import { useMagnetic } from '@/motion/useMagnetic'

const socials = [
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/prachi-priyadarshini/' },
  { label: 'GitHub', url: 'https://github.com/prachip1' },
  { label: 'Email', url: 'mailto:prachiscoding@gmail.com' },
  { label: 'Threads', url: 'https://www.threads.net/@justgetajobprachi' },
  { label: 'Instagram', url: 'https://www.instagram.com/justgetajobprachi/' },
  { label: 'X', url: 'https://x.com/getajobprachi' },
]

export default function ShowHeader() {
  const magnetic = useMagnetic({ strength: 0.3, max: 8 })

  return (
    <header className="flex flex-col gap-6">
      <Reveal className="flex items-center gap-5">
        <div className="group relative flex-shrink-0">
          <span
            className="absolute -inset-1 rounded-full bg-gray-900/10 opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-100"
            aria-hidden="true"
          />
          <img
            src="/prachishead.png"
            className="relative w-20 h-20 rounded-full object-cover ring-2 ring-transparent transition-all duration-500 group-hover:scale-105 group-hover:ring-gray-900/15"
            style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            alt="Prachi Priyadarshini"
          />
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-gray-900">Prachi Priyadarshini</h1>
          <p className="text-sm text-gray-500">Full stack developer, product builder &amp; web app maker</p>
        </div>
      </Reveal>

      <Reveal as="p" delay={90} className="text-gray-700 text-base leading-relaxed">
        Hi, I&apos;m Prachi. I build web apps and practical product tools for people who want their ideas out in the market.
        Some are live, some I&apos;m still shipping, and everything I&apos;m working on lives below.
      </Reveal>

      <Reveal delay={180} className="flex flex-wrap items-center gap-4">
        <a
          ref={magnetic.ref}
          onMouseMove={magnetic.onMouseMove}
          onMouseLeave={magnetic.onMouseLeave}
          href="https://calendar.app.google/c88iM7FpXWdA43Lu7"
          target="_blank"
          rel="noopener noreferrer"
          className="shine group relative inline-flex items-center gap-2 overflow-hidden rounded-md bg-gray-900 px-4 py-2 text-sm text-gray-100 shadow-sm transition-shadow duration-300 hover:text-white hover:shadow-lg hover:shadow-gray-900/25"
        >
          <span className="relative z-10">Book a call</span>
          <span
            className="relative z-10 transition-transform duration-500 group-hover:translate-x-1"
            style={{ transitionTimingFunction: 'var(--ease-spring)' }}
            aria-hidden="true"
          >
            →
          </span>
        </a>

        <div className="flex gap-2">
          {socials.map((social, index) => (
            <span
              key={social.label}
              className="group relative inline-flex"
              style={{ transitionDelay: `${index * 40}ms` }}
            >
              <span
                className="inline-flex transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110"
                style={{ transitionTimingFunction: 'var(--ease-spring)' }}
              >
                <SocialIcon
                  url={social.url}
                  bgColor="black"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  style={{ height: 26, width: 26 }}
                />
              </span>

              <span className="tip pointer-events-none absolute -top-8 left-1/2 z-20 whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-[11px] font-medium text-white shadow-lg">
                {social.label}
              </span>
            </span>
          ))}
        </div>
      </Reveal>
    </header>
  )
}
