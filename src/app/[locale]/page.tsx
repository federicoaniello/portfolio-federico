import About from '@/components/About';
import ContactForm from '@/components/ContactForm';
import Demo from '@/components/demo/Demo';
import Experience from '@/components/Experience';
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
        <Skills />
        <Experience />
        <Demo />
        <About />
        <ContactForm />
      </main>
      <Footer />
    </>
  );
}
