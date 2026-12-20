export function MagazineFooter() {
  return (
    <footer className="bg-[#0f0f0f] text-white">
      {/* Editorial Colophon Grid */}
      <div className="mx-auto grid max-w-[1600px] gap-10 px-4 py-16 md:grid-cols-12 md:px-10 md:py-20">
        <div className="space-y-4 md:col-span-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#ea580c]">
            COLOPHON // ISSUE NO. 04
          </p>
          <p className="max-w-md font-serif text-3xl italic leading-snug text-white">
            A curated archive for players who treat physical hardware and
            intangible digital worlds with equal reverence.
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
            TYPESET IN ANTON, INSTRUMENT SERIF, SPACE GROTESK &amp; JETBRAINS MONO.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 md:col-span-4">
          <div className="space-y-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#ea580c]">
              SECTIONS
            </h3>
            <ul className="space-y-2 font-mono text-xs uppercase tracking-[0.18em] text-white/80">
              <li>
                <a href="#top" className="hover:text-[#ea580c] transition-colors">
                  00 / Cover Stage
                </a>
              </li>
              <li>
                <a href="#reel" className="hover:text-[#ea580c] transition-colors">
                  01 / Game Reel
                </a>
              </li>
              <li>
                <a href="#manifesto" className="hover:text-[#ea580c] transition-colors">
                  02 / Visual vs Non-Visual
                </a>
              </li>
              <li>
                <a href="#lookbook" className="hover:text-[#ea580c] transition-colors">
                  03 / Lookbook
                </a>
              </li>
              <li>
                <a href="#catalog" className="hover:text-[#ea580c] transition-colors">
                  04 / Vault Drop
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#ea580c]">
              DISPATCH
            </h3>
            <ul className="space-y-2 font-mono text-xs uppercase tracking-[0.18em] text-white/80">
              <li>GLOBAL DIGITAL KEYS</li>
              <li>NUMBERED STEELBOOKS</li>
              <li>STUDIO HARDWARE</li>
              <li>RANK CONCIERGE</li>
            </ul>
          </div>
        </div>

        {/* Magazine Issue Barcode */}
        <div className="flex flex-col justify-between border border-[#ea580c]/30 p-5 md:col-span-3">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.22em] text-[#ea580c]">
            <span>ISSN 2026-004</span>
            <span>US $0.00 // OPEN</span>
          </div>

          <svg
            viewBox="0 0 220 52"
            className="my-5 h-12 w-full fill-[#ea580c]"
            aria-label="GameVault Issue 04 Editorial Barcode"
          >
            <rect x="0" y="0" width="4" height="52" />
            <rect x="7" y="0" width="2" height="52" />
            <rect x="13" y="0" width="6" height="52" />
            <rect x="23" y="0" width="2" height="52" />
            <rect x="29" y="0" width="5" height="52" />
            <rect x="38" y="0" width="2" height="52" />
            <rect x="44" y="0" width="8" height="52" />
            <rect x="56" y="0" width="3" height="52" />
            <rect x="63" y="0" width="2" height="52" />
            <rect x="69" y="0" width="6" height="52" />
            <rect x="79" y="0" width="4" height="52" />
            <rect x="87" y="0" width="2" height="52" />
            <rect x="94" y="0" width="7" height="52" />
            <rect x="105" y="0" width="3" height="52" />
            <rect x="112" y="0" width="2" height="52" />
            <rect x="119" y="0" width="5" height="52" />
            <rect x="128" y="0" width="4" height="52" />
            <rect x="137" y="0" width="2" height="52" />
            <rect x="144" y="0" width="8" height="52" />
            <rect x="156" y="0" width="2" height="52" />
            <rect x="163" y="0" width="4" height="52" />
            <rect x="171" y="0" width="6" height="52" />
            <rect x="181" y="0" width="2" height="52" />
            <rect x="188" y="0" width="5" height="52" />
            <rect x="197" y="0" width="3" height="52" />
            <rect x="205" y="0" width="2" height="52" />
            <rect x="211" y="0" width="9" height="52" />
          </svg>

          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/50">
            © 2026 GAMEVAULT ARCHIVE. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>

      {/* Monumental masthead */}
      <div className="overflow-hidden border-t border-[#ea580c]/20 px-2 pt-3">
        <p className="text-center font-display text-[20vw] leading-[0.76] tracking-tight text-[#ea580c] select-none">
          GAMEVAULT
        </p>
      </div>
    </footer>
  );
}
