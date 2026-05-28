import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Trends from './pages/Trends';
import Comparison from './pages/Comparison';
import Search from './pages/Search';
import MapView from './pages/MapView';
import About from './pages/About';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path='/'           element={<Home />} />
        <Route path='/trends'     element={<Trends />} />
        <Route path='/comparison' element={<Comparison />} />
        <Route path='/search'     element={<Search />} />
        <Route path='/map'        element={<MapView />} />
        <Route path='/about'      element={<About />} />
      </Routes>
      <Footer />
    </BrowserRouter>
  );
}
