import { onSettled } from 'solid-js';
import Deck from './components/Deck';
import DeckStatus from './components/DeckStatus';
import Finishes from './components/Finishes';
import Shelf from './components/Shelf';
import { createDeck } from './deck/deck';

export default function App() {
  const deck = createDeck();

  onSettled(() => {
    const warnBeforeLosing = (event: BeforeUnloadEvent) => {
      if (deck.tapes().some((tape) => deck.recordedOn(tape.id)))
        event.preventDefault();
    };
    window.addEventListener('beforeunload', warnBeforeLosing);
    return () => window.removeEventListener('beforeunload', warnBeforeLosing);
  });

  return (
    <main class="page">
      <Finishes />
      <h1 class="page-title">tapexd, a cassette deck in your browser</h1>
      <DeckStatus deck={deck} />
      <Deck deck={deck} />
      <Shelf deck={deck} />
    </main>
  );
}
