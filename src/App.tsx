import React, { useCallback, useState } from 'react';
import { Check, Heart, Send, Sparkles, Trees } from 'lucide-react';
import { ForestMaze, MazeResult } from './components/ForestMaze';
import { OFFER } from './data/offer';
import { MAX_HEARTS } from './data/maze';

type Step = 'intro' | 'play' | 'results' | 'offer';

export default function App() {
  const [step, setStep] = useState<Step>('intro');
  const [result, setResult] = useState<MazeResult | null>(null);
  const [playKey, setPlayKey] = useState(0);
  const [offerLocked, setOfferLocked] = useState(false);

  const start = () => {
    setResult(null);
    setOfferLocked(false);
    setPlayKey((k) => k + 1);
    setStep('play');
  };

  const onFinished = useCallback((r: MazeResult) => {
    setResult(r);
    setStep('results');
  }, []);

  const won = result?.outcome === 'won' || result?.outcome === 'guided';

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-moss/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-moss text-white flex items-center justify-center font-display text-xs font-bold">
            DA
          </div>
          <div>
            <p className="font-display font-bold text-sm text-moss leading-none">Forest Guide</p>
            <p className="font-mono text-[9px] uppercase tracking-widest text-leaf mt-0.5">
              Dream Aspect
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] text-moss/50 bg-white border border-moss/10 px-2.5 py-1 rounded-full">
          {step === 'intro' && 'Start'}
          {step === 'play' && 'Play'}
          {step === 'results' && (won ? 'Game Won' : 'Game Over')}
          {step === 'offer' && 'Offer'}
        </span>
      </header>

      <main className="flex-1 px-4 py-8 max-w-lg mx-auto w-full">
        {step === 'intro' && (
          <section className="text-center">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-moss bg-white border border-moss/15 px-3 py-1 rounded-full mb-4">
              <Trees size={12} />
              Cute forest · ~45 seconds
            </div>
            <h1 className="font-display font-bold text-3xl text-moss tracking-tight">
              Through the forest
            </h1>
            <p className="mt-3 text-sm text-moss/70 leading-relaxed">
              Guide the fox to the clearing. Dodge trouble mobs. You get{' '}
              <strong className="text-moss">3 hearts</strong>. The last stretch is narrow — stay
              focused.
            </p>

            <div className="mt-6 bg-white border border-moss/15 rounded-2xl p-4 text-left text-sm text-moss/80 space-y-2 shadow-sm">
              <p className="font-display font-bold text-moss">How it works</p>
              <p>1. Move with arrows or WASD (or on-screen pads).</p>
              <p>2. Touch a mob → lose a heart + a short lesson.</p>
              <p>
                3. After a hit, you can keep going — or press{' '}
                <strong>Let Dream Aspect lead</strong>.
              </p>
              <p>4. 3 deaths = Game Over. Reach 🏁 = Game Won.</p>
            </div>

            <div className="mt-5 flex justify-center gap-1">
              {Array.from({ length: MAX_HEARTS }).map((_, i) => (
                <Heart key={i} size={20} className="fill-rose-500 text-rose-500" />
              ))}
            </div>

            <button
              type="button"
              onClick={start}
              className="mt-6 w-full font-display font-bold text-sm text-white bg-moss hover:bg-[#345a43] py-3.5 rounded-2xl cursor-pointer shadow-lg"
            >
              Enter the forest
            </button>
          </section>
        )}

        {step === 'play' && <ForestMaze key={playKey} onFinished={onFinished} />}

        {step === 'results' && result && (
          <section>
            <div className="text-center mb-5">
              <p
                className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest px-3 py-1 rounded-full mb-3 border ${
                  won
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-100'
                    : 'text-rose-700 bg-rose-50 border-rose-100'
                }`}
              >
                {result.outcome === 'guided' ? (
                  <>
                    <Sparkles size={12} /> Guided clear
                  </>
                ) : won ? (
                  'Clearing reached'
                ) : (
                  'Lost in the woods'
                )}
              </p>
              <h2
                className={`font-display font-bold text-3xl ${
                  won ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {won ? 'Game Won' : 'Game Over'}
              </h2>
              <p className="text-sm text-moss/60 mt-2">
                {result.outcome === 'guided'
                  ? 'Dream Aspect walked you through — that’s the product lesson.'
                  : won
                    ? 'You made it on your own. Focus paid off.'
                    : 'Three hearts gone. The forest is loud alone.'}
              </p>
              <div className="mt-3 flex justify-center gap-1">
                {Array.from({ length: MAX_HEARTS }).map((_, i) => (
                  <Heart
                    key={i}
                    size={18}
                    className={
                      i < result.heartsLeft
                        ? 'fill-rose-500 text-rose-500'
                        : 'text-slate-300'
                    }
                  />
                ))}
              </div>
            </div>

            <div className="mb-4 bg-white border border-moss/15 rounded-2xl p-4 text-left shadow-sm">
              <p className="font-mono text-[9px] uppercase tracking-widest text-moss/50 mb-2">
                You avoided
              </p>
              {result.hits.length === 0 ? (
                <p className="text-sm text-moss/70 leading-relaxed">
                  Time crunch, scope creep, vanity metrics — by staying on the path and
                  reaching the clearing yourself.
                </p>
              ) : (
                <>
                  <p className="text-sm text-moss/70 leading-relaxed mb-2">
                    You cleared most of the noise. These still tagged you:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {result.hits.map((h, i) => (
                      <span
                        key={`${h.label}-${i}`}
                        className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold text-rose-800 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full"
                      >
                        {h.emoji} {h.label}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {result.hits.length > 0 && (
              <div className="mb-4 space-y-2">
                <p className="font-mono text-[9px] uppercase tracking-widest text-amber-700/80">
                  Lessons learned
                </p>
                {result.hits.map((h, i) => (
                  <div
                    key={`${h.label}-tip-${i}`}
                    className="bg-white border border-amber-100 rounded-xl p-3 text-left shadow-sm"
                  >
                    <p className="font-display font-bold text-sm text-moss">
                      {h.emoji} {h.label}
                    </p>
                    <p className="text-[12px] text-moss/70 mt-1">{h.tip}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-left mb-4">
              <p className="font-mono text-[9px] uppercase tracking-widest text-emerald-700 mb-2">
                Your plan
              </p>
              <p className="font-display text-sm text-moss leading-relaxed">
                {OFFER.planSentence}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep('offer')}
              className="w-full font-display font-bold text-sm text-white bg-moss hover:bg-[#345a43] py-3.5 rounded-2xl cursor-pointer"
            >
              Proceed with the offer
            </button>
            <button
              type="button"
              onClick={start}
              className="mt-3 w-full font-display font-bold text-sm text-moss bg-white border border-moss/15 py-3 rounded-2xl cursor-pointer"
            >
              Play again
            </button>
          </section>
        )}

        {step === 'offer' && (
          <section>
            <div className="bg-white border border-moss/15 rounded-3xl p-6 shadow-sm text-left">
              <span className="font-mono text-[10px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded-full border text-indigo-600 bg-indigo-50 border-indigo-200">
                {OFFER.offerModel}
              </span>
              <h2 className="font-display font-bold text-xl text-moss mt-3">{OFFER.offerName}</h2>
              <p className="font-mono text-xs text-moss/50 mt-1">{OFFER.offerPrice}</p>
              <ul className="mt-5 space-y-2.5">
                {OFFER.offerBullets.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-xs text-moss/80">
                    <span className="p-1 rounded-lg shrink-0 mt-0.5 bg-emerald-50 text-emerald-600">
                      <Check size={12} />
                    </span>
                    {b}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-xs text-moss/60 leading-relaxed border-t border-moss/10 pt-4">
                {OFFER.planSentence}
              </p>

              {offerLocked ? (
                <div className="mt-5 text-center border-t border-moss/10 pt-4">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full mb-3">
                    <Check size={12} /> Offer locked
                  </p>
                  <a
                    href="mailto:victor@dreamaspect.co?subject=Forest%20Guide%20Offer"
                    className="inline-flex items-center gap-2 font-display font-bold text-sm text-white bg-slate-900 px-6 py-3 rounded-xl"
                  >
                    <Send size={14} /> Talk to Victor
                  </a>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setOfferLocked(true)}
                  className="mt-5 w-full font-display font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 py-3.5 rounded-xl cursor-pointer"
                >
                  Accept — challenge the status quo
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setStep('intro')}
              className="mt-4 block mx-auto font-mono text-xs text-moss/40 hover:text-moss cursor-pointer"
            >
              Back to start
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
