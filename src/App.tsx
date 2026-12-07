import wrappedJson from './data/wrapped.json';
import type { WrappedData } from './types/wrapped.ts';
import { StoryShell, type SlideDefinition } from './components/StoryShell.tsx';
import { CoverSlide } from './components/slides/CoverSlide.tsx';
import { OverviewSlide } from './components/slides/OverviewSlide.tsx';
import { TopGameSlide } from './components/slides/TopGameSlide.tsx';
import { ArchetypeSlide } from './components/slides/ArchetypeSlide.tsx';
import { WeightSlide } from './components/slides/WeightSlide.tsx';
import { CalendarSlide } from './components/slides/CalendarSlide.tsx';
import { LocationsSlide } from './components/slides/LocationsSlide.tsx';
import { MilestonesSlide } from './components/slides/MilestonesSlide.tsx';
import { DesignersErasSlide } from './components/slides/DesignersErasSlide.tsx';
import { SummarySlide } from './components/slides/SummarySlide.tsx';

const data = wrappedJson as WrappedData;

export default function App() {
  const slides: SlideDefinition[] = [
    {
      id: 'cover',
      gradient: 'from-fuchsia-600 via-violet-700 to-indigo-950',
      ambientGlow: 'bg-gradient-to-tr from-fuchsia-600 to-indigo-700',
      render: ({ goNext }) => <CoverSlide data={data} onStart={goNext} />,
    },
    {
      id: 'overview',
      gradient: 'from-orange-500 via-rose-600 to-purple-900',
      ambientGlow: 'bg-gradient-to-tr from-orange-500 to-purple-800',
      render: () => <OverviewSlide data={data} />,
    },
    {
      id: 'top-games',
      gradient: 'from-pink-600 via-fuchsia-700 to-slate-950',
      ambientGlow: 'bg-gradient-to-tr from-pink-600 to-fuchsia-900',
      render: () => <TopGameSlide data={data} />,
    },
    {
      id: 'archetype',
      gradient: 'from-violet-600 via-indigo-700 to-cyan-900',
      ambientGlow: 'bg-gradient-to-tr from-violet-600 to-cyan-700',
      render: () => <ArchetypeSlide data={data} />,
    },
    {
      id: 'weight',
      gradient: 'from-emerald-600 via-teal-700 to-slate-950',
      ambientGlow: 'bg-gradient-to-tr from-emerald-500 to-teal-900',
      render: () => <WeightSlide data={data} />,
    },
    {
      id: 'calendar',
      gradient: 'from-amber-500 via-orange-600 to-rose-950',
      ambientGlow: 'bg-gradient-to-tr from-amber-500 to-rose-800',
      render: () => <CalendarSlide data={data} />,
    },
    {
      id: 'locations',
      gradient: 'from-cyan-600 via-blue-700 to-indigo-950',
      ambientGlow: 'bg-gradient-to-tr from-cyan-500 to-indigo-800',
      render: () => <LocationsSlide data={data} />,
    },
    {
      id: 'milestones',
      gradient: 'from-lime-600 via-emerald-700 to-teal-950',
      ambientGlow: 'bg-gradient-to-tr from-lime-500 to-teal-900',
      render: () => <MilestonesSlide data={data} />,
    },
    {
      id: 'designers-eras',
      gradient: 'from-purple-600 via-fuchsia-700 to-rose-950',
      ambientGlow: 'bg-gradient-to-tr from-purple-600 to-rose-800',
      render: () => <DesignersErasSlide data={data} />,
    },
    {
      id: 'summary',
      gradient: 'from-zinc-900 via-indigo-950 to-fuchsia-950',
      ambientGlow: 'bg-gradient-to-tr from-indigo-700 to-fuchsia-700',
      render: ({ goTo }) => (
        <SummarySlide data={data} onReplay={() => goTo(0)} />
      ),
    },
  ];

  return (
    <StoryShell
      username={data.meta.username}
      year={data.meta.year}
      slides={slides}
    />
  );
}
