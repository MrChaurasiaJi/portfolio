import ScrollProgress from "./components/ScrollProgress";
import CursorGlow from "./components/CursorGlow";
import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import About from "./components/About";
import Work from "./components/Work";
import Skills from "./components/Skills";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import useTheme from "./hooks/useTheme";
import "./index.css";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="app">
      <ScrollProgress />
      <CursorGlow />
      <NavBar theme={theme} onToggleTheme={toggleTheme} />
      <main>
        <Hero />
        <About />
        <Work />
        <Skills />
        <Certificates />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
