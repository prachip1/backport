import ShowHeader from './show-header';
import ShowTools from './show-tools';
import Authenticate from './autheticate';
import Footer from './footer';
import HomeProjects from './home-projects';
import Reveal from './motion/Reveal';
import BackToTop from './motion/BackToTop';


export default function Home() {
  return (
    <div data-theme="black" className='font-display min-h-screen bg-white'>
      <Authenticate />
      <main className="max-w-3xl mx-auto px-6 pb-16 pt-6 flex flex-col gap-20">
        <ShowHeader />
        <HomeProjects />
        <section className="flex flex-col gap-5">
          <Reveal as="h2" className="text-xl font-semibold text-gray-900">Tools I use</Reveal>
          <ShowTools />
        </section>
        <Footer />
      </main>
      <BackToTop />
    </div>
  )
}
