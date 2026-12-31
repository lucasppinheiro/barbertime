import type { ReactNode } from "react";

// Uma pessoa por serviço, com tons de pele e de cabelo reais. O desenho destaca
// o que muda: o corte, a barba, a sobrancelha ou o tratamento.
const LINE = "#2f1d16";

const HAIR =
  "M11 23C9 11 14 5 24 5s15 6 13 18c-2-1-2-5-3-8c-6 1-12 0-16-3c-1 4-5 6-7 11z";
const SHORT_HAIR =
  "M12 21v-2c0-7 5-11 12-11s12 4 12 11v2c-2-5-5-8-12-8s-10 3-12 8z";
const BEARD =
  "M12 25v3c0 9 6 15 12 15s12-6 12-15v-3c-1 4-3 5-5 5c-3-2-11-2-14 0c-2 0-4-1-5-5z";

function Face({
  skin,
  hair,
  beard,
  hasThickBrows = false,
  children,
}: {
  skin: string;
  hair?: string;
  beard?: string;
  hasThickBrows?: boolean;
  children?: ReactNode;
}) {
  return (
    <>
      <path
        d="M12 23c-3-1-4 1-3.5 3.5S10.5 30 12.5 29.5M36 23c3-1 4 1 3.5 3.5S37.5 30 35.5 29.5"
        fill={skin}
      />
      <path
        d="M12 19v9c0 8 6 14 12 14s12-6 12-14v-9c0-7-5-11-12-11s-12 4-12 11z"
        fill={skin}
      />
      {hair && <path d={HAIR} fill={hair} stroke="none" />}
      {beard ? (
        <>
          <path d={BEARD} fill={beard} stroke="none" />
          <path d="M21 34.5h6" stroke="#d58f80" strokeWidth="2" />
        </>
      ) : (
        <path d="M21 34.5q3 1.5 6 0" />
      )}
      {children}
      <path
        d="M16.5 21.5q2.5-1.5 5 0M26.5 21.5q2.5-1.5 5 0"
        strokeWidth={hasThickBrows ? 3 : 1.5}
      />
      <path d="M19 25.5v.2M29 25.5v.2" strokeWidth="2.6" />
    </>
  );
}

const icons: Record<string, ReactNode> = {
  "corte-tradicional": <Face skin="#f0c4a4" hair="#6b4129" />,
  degrade: (
    <Face skin="#a56b45">
      <linearGradient id="degrade" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#1c1411" />
        <stop offset="1" stopColor="#1c1411" stopOpacity="0" />
      </linearGradient>
      <g stroke="none">
        <path
          d="M12 13h5.5c-1 5-2 9-3 13H12zM36 13h-5.5c1 5 2 9 3 13H36z"
          fill="url(#degrade)"
        />
        <path
          d="M12 14C10 6 15 3 25 3s13 4 11 11c-8-2.5-16-2.5-24 0z"
          fill="#1c1411"
        />
      </g>
    </Face>
  ),
  "corte-maquina": (
    <Face skin="#d9a179">
      <path d={SHORT_HAIR} fill="#3d2a21" stroke="none" />
    </Face>
  ),
  "corte-infantil": (
    <>
      <path
        d="M9 26c-3-1-4 1-3.5 3S7.5 32 9.5 31.5M39 26c3-1 4 1 3.5 3S40.5 32 38.5 31.5"
        fill="#f6d0b6"
      />
      <circle cx="24" cy="27" r="15" fill="#f6d0b6" />
      <path
        d="M9 26c0-9 6-14 14-14c-2-3 0-7 4-7c-1 2 0 4 1 7c7 1 11 7 11 14c-4-2-6-4-7-7c-6 4-16 4-23 7z"
        fill="#a34b2a"
        stroke="none"
      />
      <path d="M18 29v.2M30 29v.2" strokeWidth="3.2" />
      <path d="M19 34.5q5 4 10 0" />
    </>
  ),
  // Sem cabelo, para a barba aparecer.
  barba: <Face skin="#e3ad88" beard="#7a4026" />,
  // A máquina de acabamento faz o contorno.
  acabamento: (
    <>
      <g transform="translate(-6)">
        <Face skin="#9a6240">
          <path d={SHORT_HAIR} fill="#1f1613" stroke="none" />
        </Face>
      </g>
      <path d="M38 17v-4M41 17v-4M44 17v-4" />
      <path d="M36.5 16.5h9l-1 5h-7z" fill="#dfe5ec" />
      <path
        d="M37.5 21.5h7l1 6-1 13a3.5 3 0 0 1-7 0l-1-13z"
        fill="#4a5a70"
      />
      <path d="M41 27v4" stroke="#fff" />
    </>
  ),
  sobrancelha: <Face skin="#edbd9b" hair="#33241e" hasThickBrows />,
  "limpeza-pele": (
    <Face skin="#bd8259" hair="#2b1e19">
      <path
        d="M13.5 20c4 0 7-2 10.5-2s6.5 2 10.5 2v8c0 7-5 12.5-10.5 12.5S13.5 35 13.5 28z"
        fill="#a3cfae"
        stroke="none"
      />
      <g fill="#bd8259" stroke="none">
        <ellipse cx="19" cy="25" rx="3.6" ry="3" />
        <ellipse cx="29" cy="25" rx="3.6" ry="3" />
        <ellipse cx="24" cy="34.5" rx="4" ry="2" />
      </g>
    </Face>
  ),
  "corte-barba": <Face skin="#8f5a3a" hair="#1b1310" beard="#1b1310" />,
  "combo-completo": (
    <Face skin="#f3c9ab" hair="#8c4527" beard="#8c4527" hasThickBrows />
  ),
  // O pincel escurece os fios grisalhos.
  pigmentacao: (
    <>
      <g transform="translate(-6)">
        <Face skin="#d49a70" hair="#b4b4b8">
          <path
            d={HAIR}
            fill="#2c201b"
            stroke="none"
            clipPath="polygon(42% 0, 100% 0, 100% 100%, 62% 100%)"
          />
        </Face>
      </g>
      <path d="M41 27v15" stroke="#a34b2a" strokeWidth="3.5" />
      <path d="M37 20h8v5.5c0 1-1 2-2 2h-4c-1 0-2-1-2-2z" fill="#dfe5ec" />
      <path d="M37 20l.5-7c2 1.5 5 1.5 7 0l.5 7z" fill="#2c201b" />
    </>
  ),
  // Frasco de creme com a gota.
  hidratacao: (
    <>
      <g transform="translate(-6)">
        <Face skin="#b57a50" hair="#4b2d20" />
      </g>
      <path d="M41 21v-5M37 16h5.5" strokeWidth="2.5" />
      <path
        d="M37.5 21h7a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-18a2 2 0 0 1 2-2z"
        fill="#fff"
      />
      <path
        d="M41 27c2 2.5 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1-3 3-5.5z"
        fill="#3b8fe0"
        stroke="none"
      />
    </>
  ),
};

export function ServiceIcon({ id }: { id: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 48 48"
      className="size-13 shrink-0"
      fill="none"
      stroke={LINE}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {icons[id]}
    </svg>
  );
}
