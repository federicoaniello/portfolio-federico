import About from '@/components/About';
import ContactForm from '@/components/ContactForm';
import Configurator from '@/components/configurator/Configurator';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Skills from '@/components/Skills';

export default function Home() {
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <Configurator />
        <About />
        <Skills />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
