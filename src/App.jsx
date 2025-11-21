import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [weirdSentence, setWeirdSentence] = useState('Bizarre...');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [uselessFact, setUselessFact] = useState('');

  // Track mouse position
  useEffect(() => {
    const handleMouseMove = (event) => {
      setMousePos({ x: event.clientX, y: event.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Change background color and weird sentence periodically
  useEffect(() => {
    const colorInterval = setInterval(() => {
      const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
      setBgColor(randomColor);
    }, 2000);

    const fetchWeirdSentence = async () => {
      try {
        const response = await axios.get('http://127.0.0.1:3000/api/weird-sentence');
        setWeirdSentence(response.data.sentence);
        document.title = response.data.sentence;
      } catch (error) {
        console.error("Failed to fetch weird sentence:", error);
        setWeirdSentence("Le serveur est aussi bizarre que ce site.");
      }
    };
    
    fetchWeirdSentence(); // Initial fetch
    const sentenceInterval = setInterval(fetchWeirdSentence, 3000);

    return () => {
      clearInterval(colorInterval);
      clearInterval(sentenceInterval);
    };
  }, []);

  const handleClick = async () => {
    setIsLoading(true);
    setImageUrl('');
    setUselessFact('');
    try {
      // Fetch image
      const imgResponse = await fetch(`https://picsum.photos/500?grayscale&blur=2&r=${Date.now()}`);
      if (imgResponse.ok) {
        setImageUrl(imgResponse.url);
      }
      
      // Fetch useless fact
      const factResponse = await axios.get('https://uselessfacts.jsph.pl/random.json?language=en');
      setUselessFact(factResponse.data.text);

    } catch (error) {
      console.error("Failed to fetch data:", error);
      setUselessFact('An error occurred, which is not a useless fact at all.');
    } finally {
        setIsLoading(false);
    }
  };

  const rotationX = (mousePos.y / window.innerHeight - 0.5) * 30;
  const rotationY = (mousePos.x / window.innerWidth - 0.5) * 30;

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-white font-mono transition-colors duration-1000 overflow-hidden"
      style={{ backgroundColor: bgColor }}
    >
       <div className="absolute top-0 left-0 text-6xl pointer-events-none" style={{ transform: `translate(${mousePos.x - 30}px, ${mousePos.y - 40}px)` }}>
        👁️
      </div>
      <div
        className="p-8 bg-black bg-opacity-60 rounded-lg shadow-2xl text-center transition-transform duration-200 ease-out"
        style={{
          transform: `perspective(1000px) rotateX(${rotationX}deg) rotateY(${rotationY}deg)`
        }}
      >
        <h1 className="text-5xl font-bold mb-4 animate-pulse">
          {weirdSentence}
        </h1>
        <p className="text-lg mb-6">
          Votre expérience utilisateur est notre dernière priorité.
        </p>
        <button
          onClick={handleClick}
          disabled={isLoading}
          className="px-6 py-3 bg-red-600 hover:bg-red-800 text-white font-bold rounded-lg transform hover:scale-125 transition-transform duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed animate-bounce"
        >
          {isLoading ? 'CALCUL EN COURS...' : 'SURTOUT, NE PAS CLIQUER'}
        </button>

        {uselessFact && (
            <p className="mt-6 text-yellow-300 italic p-4 bg-gray-800 rounded-md max-w-md">
                Fait Inutile: {uselessFact}
            </p>
        )}

        {imageUrl && (
          <div className="mt-8 border-8 border-purple-500 p-2 bg-black bg-opacity-50 animate-spin [animation-duration:10s]">
            <img 
              src={imageUrl} 
              alt="A weird random grayscale" 
              className="w-full h-auto max-w-md"
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
