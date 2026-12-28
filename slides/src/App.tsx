import { hasSpeakerNotes } from './content.ts'
import { Exercise } from './exercise/Exercise.tsx'
import { NotesView } from './presentation/NotesView.tsx'
import { Presentation } from './presentation/Presentation.tsx'
import { useRoute } from './route.ts'

export function App() {
  const route = useRoute()
  if (route.view === 'exercise') return <Exercise slug={route.slug} />
  if (route.view === 'notes' && hasSpeakerNotes) return <NotesView position={route.position} />
  return <Presentation position={route.position} />
}
