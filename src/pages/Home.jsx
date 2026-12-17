import Hero from '../components/Hero';
import About from '../components/About';
import Teaching from '../components/Teaching';
import Research from '../components/Research';
import Publications from '../components/Publications';
import Experience from '../components/Experience';
import Qualifications from '../components/Qualifications';
import Achievements from '../components/Achievements';
import Conferences from '../components/Conferences';
import AcademicProfiles from '../components/AcademicProfiles';
import Contact from '../components/Contact';

export default function Home() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="pt-[72px] focus:outline-none lg:pt-20"
    >
      <Hero />
      <About />
      <Teaching />
      <Research />
      <Publications />
      <Experience />
      <Qualifications />
      <Achievements />
      <Conferences />
      <AcademicProfiles />
      <Contact />
    </main>
  );
}
