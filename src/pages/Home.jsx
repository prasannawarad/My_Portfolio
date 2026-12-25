import About from '../home/About';
import Contact from '../home/Contact';
import Experience from '../home/Experience';
import Hero from '../home/Hero';
import Projects from '../home/Projects';
import Skills from '../home/Skills';
import Story from '../scene/Story';
import '../home/home.css';
import '../home/phone.css';

function Home() {
  return (
    <>
      <Hero />
      <Story />
      <Projects />
      <Experience />
      <Skills />
      <About />
      <Contact />
    </>
  );
}

export default Home;
