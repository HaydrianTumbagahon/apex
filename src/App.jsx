import Story from './ui/Story.jsx';
import ScrollProgress from './ui/ScrollProgress.jsx';
import Scene from './scene/Scene.jsx';
import CloseButton from './ui/CloseButton.jsx';
import CarPicker from './ui/CarPicker.jsx';
import Loader from './ui/Loader.jsx';
import { useScrollStory } from './scroll/useScrollStory.js';

function App() {
  const teamsScrollControl = useScrollStory();

  return (
    <main className="min-h-screen text-white">
      <div className="fixed inset-0 z-0" id="canvas-wrap">
        <Scene />
      </div>
      <div className="pointer-events-none relative z-10">
        <Story teamsScrollControl={teamsScrollControl} />
      </div>
      <ScrollProgress />
      <CloseButton />
      <CarPicker />
      <Loader />
    </main>
  );
}

export default App;
