import React, { useState, useEffect, useRef } from 'react';
import { useCopyIp } from '../hooks/useCopyIp';
import { Toast } from '../components/ui/Toast';
import CyclicTitle from '../components/ui/CyclicTitle';
import RainBg from '../components/RainBg';
import { BorderBeam } from '../components/ui/BorderBeam';
import { PlayerStatsModal } from '../components/widgets/PlayerStatsModal';
import { MouseParticleOverlay } from '../components/widgets/MouseParticleOverlay';
import { BeforeAfterSlider } from '../components/widgets/BeforeAfterSlider';
import './MinecraftHub.css';

// ═══════════════════════════════════════════════════
//  DATA
// ═══════════════════════════════════════════════════

const SERVER_ADDRESS = 'nodo-persistente.baires.cloud';
const MAP_LAUNCH_DATE = new Date('2025-10-07T00:00:00-03:00');
const MAP_ACTIVE_DAYS = Math.max(1, Math.floor((Date.now() - MAP_LAUNCH_DATE.getTime()) / 86400000));

const HITOS_DATA = [
  {
    id: 'origen',
    code: 'HITO // 01',
    rarity: 'LEGENDARIO',
    accent: 'purple',
    icon: '🌍',
    title: 'Origen del Nodo',
    date: 'OCT 2025',
    desc: 'Lanzamiento del mundo permanente Vanilla+. Un solo mapa continuo sin reinicios ni borrados.',
    stat: '0 RESETS',
  },
  {
    id: 'industrial',
    code: 'HITO // 02',
    rarity: 'ÉPICO',
    accent: 'aqua',
    icon: '⚙️',
    title: 'Era Industrial 20 TPS',
    date: '2026',
    desc: 'Despliegue de granjas técnicas de hierro, pólvora, brujas, shulkers y oro corriendo estables a 20 TPS.',
    stat: '20.0 TPS',
  },
  {
    id: 'salto-26-4',
    code: 'HITO // 03',
    rarity: 'MÍTICO',
    accent: 'gold',
    icon: '🚀',
    title: 'Salto a Fabric 26.4',
    date: 'DIC 2026',
    desc: 'Actualización completa del servidor con entrada 100% Vanilla sin mods obligatorios y migración automática de homes.',
    stat: 'v26.4 LIVE',
  },
  {
    id: 'ecosistema',
    code: 'HITO // 04',
    rarity: 'RARO',
    accent: 'green',
    icon: '✨',
    title: 'AFK Verde & Logros FX',
    date: '2026',
    desc: 'Integración de Unplugged AFK (/unplug) y sistema diegético de logros épicos con partículas cosméticas.',
    stat: '10 EFECTOS',
  },
];

const ESSENTIAL_MODS = [
  { name: 'AppleSkin',         desc: 'Información útil sobre la comida',       icon: '🍎' },
  { name: 'ClientSort',        desc: 'Ordenamiento automático de inventario',  icon: '📦' },
  { name: 'Fabric API',        desc: 'Base del ecosistema Fabric',             icon: '🧩' },
  { name: 'FerriteCore',       desc: 'Reducción de uso de RAM',                icon: '🔋' },
  { name: 'ImmediatelyFast',   desc: 'Optimización de renderizado',            icon: '⚡' },
  { name: 'Lithium',           desc: 'Optimización general del cliente',       icon: '🚀' },
  { name: 'MaLiLib',           desc: 'Librería base para otros mods',          icon: '📚' },
  { name: 'ShulkerBoxTooltip', desc: 'Ver interior de shulkers',              icon: '🧰' },
  { name: 'Sodium',            desc: 'Renderizado ultra-optimizado',           icon: '🧪' },
];

const VISUAL_MODS = [
  { name: 'ElytraTrails',  desc: 'Estelas al volar con élitros',                 icon: '🦋' },
  { name: 'Flashback',     desc: 'Replay mod y grabación',                       icon: '🎥' },
  { name: 'Particle Core', desc: 'Librería de partículas',                       icon: '✨' },
  { name: 'Voxy',          desc: 'LOD extremo — en espera de versión 26.4',      icon: '🏔️' },
];

const SYSTEMS_DATA = [
  {
    id: 'logros', icon: '🏆', title: 'Logros & Visual FX', version: 'v7.3', accent: 'purple',
    command: '/trigger np_menu',
    effects: [
      { name: '🍃 Aventurero',     ach: 'Hora de Aventuras', type: 'tinted_leaves', desc: 'Descubre todos los biomas.' },
      { name: '🌸 Dieta',          ach: 'Dieta Equilibrada', type: 'heart', desc: 'Come de todo, aunque no sea bueno para ti.' },
      { name: '❤️ Cobertura',      ach: 'Catálogo Completo', type: 'cherry_leaves', desc: '¡Domestica a todas las variantes de gato!' },
      { name: '🔥 Compromiso',     ach: 'Serio Compromiso',  type: 'soul_fire_flame', desc: 'Mejora una azada con un lingote de netherita.' },
      { name: '💥 Overkill',       ach: 'Sobre-Exagerado',   type: 'crit', desc: 'Da en el blanco del objetivo desde 30 metros.' },
      { name: '✨ Postales',       ach: 'Postmortal',        type: 'totem_of_undying', desc: 'Engaña a la muerte con un tótem de inmortalidad.' },
      { name: '🧟 Furia',          ach: 'Doctor Zombi',      type: 'happy_villager', desc: 'Debilita y cura a un aldeano zombi.' },
      { name: '🧪 Cómo llegamos',  ach: 'Efectos',           type: 'witch', desc: 'Ten todos los efectos de pociones a la vez.' },
      { name: '☁️ Buenas Vistas',  ach: 'Cima del mundo',    type: 'cloud', desc: 'Comercia con un aldeano en el límite de altura.' },
      { name: '🐚 Hogar',          ach: 'Faro Completo',     type: 'nautilus', desc: 'Construye un faro a su máxima potencia.' },
    ],
  },
  {
    id: 'clima', icon: '⛈️', title: 'Clima Atmosférico', version: 'v1.2', accent: 'aqua',
    features: [
      { icon: '☂️', label: 'Lluvia',   val: 'Mensaje chat + Sonido ambiente' },
      { icon: '⚡', label: 'Tormenta', val: 'Efectos visuales intensos'      },
    ],
  },
  {
    id: 'bienvenida', icon: '✨', title: 'NP Bienvenida', version: 'v1.0', accent: 'gold',
    features: [
      { icon: '📜', label: 'Holograma', val: 'Texto flotante en el Spawn'  },
      { icon: '✨', label: 'Partículas', val: 'Decoración al ingresar'     },
    ],
  },
];

const MODALS_DATA = {
  version: {
    title: 'Protocolo de Actualización · v26.4',
    body: 'El mapa es permanente: el servidor actualiza su versión siguiendo las releases oficiales de Minecraft tras un período de estabilidad, conservando el mundo y las construcciones.',
    timeline: [
      {
        ver: '26.4',
        date: 'Actual',
        current: true,
        items: [
          'Entrada 100% compatible con Minecraft 26.4 Vanilla (sin mods obligatorios).',
          'Migración a BlossomHomes conservando todos los /home de los jugadores.',
          'Pack de mods de cliente y servidor actualizados a Fabric 26.4.',
        ],
      },
      {
        ver: '26.2',
        date: 'Anterior',
        items: [
          'Expansión de granjas técnicas, sistema de logros con partículas y galería.',
          'Optimización de servidor con C2ME, Lithium, Krypton y FerriteCore.',
        ],
      },
      {
        ver: '26.1',
        date: 'Origen',
        items: [
          'Inicio del mapa permanente Nodo Persistente en arquitectura Vanilla+.',
        ],
      },
    ],
  },
  rendimiento: {
    title: 'Rendimiento Técnico',
    body: 'Servidor Vanilla+. 20 TPS constantes. La infraestructura está optimizada para soportar múltiples jugadores simultáneos y granjas técnicas complejas sin que se lagee ni explote todo.',
  },
  estetica: {
    title: 'Filosofía Visual',
    body: 'Inmersión visual sin compromisos. Las mejoras visuales — partículas, clima, sonidos — se implementan usando herramientas nativas de Vanilla. Los mejores mods visuales siempre van a ser client-side y completamente opcionales.',
  },
};

const TABS = [
  { id: 'mods',      label: 'Mods',      icon: '🛠️' },
  { id: 'sistemas',  label: 'Sistemas',  icon: '⚙️' },
  { id: 'descargas', label: 'Descargas', icon: '📥' },
  { id: 'satelite',  label: 'Satélite',  icon: '🛰️' },
  { id: 'proyectos', label: 'Proyectos', icon: '🏗️' },
  { id: 'galeria',   label: 'Galería',   icon: '📸' },
];

// ═══════════════════════════════════════════════════


//  BASE CARD
// ═══════════════════════════════════════════════════

const Card = ({ className = '', children, onClick, style, id }) => {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      id={id}
      className={`mc-card ${className}`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      style={style}
    >
      <div className="mc-card-spotlight" aria-hidden="true" />
      {children}
    </div>
  );
};


// ═══════════════════════════════════════════════════
//  TAB: MODS
// ═══════════════════════════════════════════════════

const PANELS = [
  { mods: ESSENTIAL_MODS, title: 'Mods Recomendados', sub: 'Opcionales — mejoran FPS y comodidad (podés entrar sin mods)', icon: '🛠️', accent: 'green', badge: 'RECOMENDADOS', badgeClass: 'badge-green' },
  { mods: VISUAL_MODS,    title: 'Mods Visuales',     sub: '100% opcionales y client-side',                                 icon: '🎨', accent: 'gold',  badge: 'OPCIONALES',   badgeClass: 'badge-gold'  },
];

const ModsTab = () => (
  <div className="mods-grid">
    {PANELS.map(panel => (
      <Card key={panel.title} className={`mods-panel panel-${panel.accent}`}>
        <div className="mods-panel-head">
          <span className="mods-panel-icon">{panel.icon}</span>
          <div>
            <h3>{panel.title}</h3>
            <p>{panel.sub}</p>
          </div>
          <span className={`mc-badge ${panel.badgeClass}`}>{panel.badge}</span>
        </div>
        <div className="mods-list">
          {panel.mods.map(m => (
            <div key={m.name} className="mod-row">
              <span className="mod-icon">{m.icon}</span>
              <div className="mod-info">
                <span className="mod-name">{m.name}</span>
                <span className="mod-desc">{m.desc}</span>
              </div>
              <div className={`mod-dot dot-${panel.accent}`} />
            </div>
          ))}
        </div>
      </Card>
    ))}
  </div>
);

// ═══════════════════════════════════════════════════
//  TAB: SISTEMAS
// ═══════════════════════════════════════════════════

const SistemasTab = ({ onCopy }) => {
  const [openEffects, setOpenEffects] = useState(true);

  const handleCopyCmd = (cmd) => {
    onCopy(cmd, 'Comando copiado al portapapeles');
  };

  const spawnParticles = (type, name) => {
    window.dispatchEvent(new CustomEvent('spawn-mouse-particles', { detail: { type, duration: 5000 } }));
    onCopy('', `Equipado: ${name}`); 
  };

  return (
    <div className="sistemas-grid">
      {SYSTEMS_DATA.map(sys => (
        <Card key={sys.id} id={sys.id === 'logros' ? 'logros-card' : undefined} className={`sistema-card border-${sys.accent}`}>
          <div className="sistema-head">
            <span className="sistema-icon">{sys.icon}</span>
            <div>
              <h3>{sys.title}</h3>
              <div className="sistema-tags">
                <span className="mc-badge badge-dim">{sys.version}</span>
                <span className="mc-badge badge-green">ONLINE</span>
              </div>
            </div>
          </div>

          {sys.command && (
            <>
              <p className="sys-desc" style={{ marginBottom: '16px', fontSize: '0.9rem', color: '#aaa', marginTop: '10px' }}>
                Al desbloquear estos logros épicos, podrás equiparte partículas cosméticas que te seguirán a todas partes en el servidor. <br/>
                <strong style={{color: '#a78bfa'}}>Hacé click en cualquiera de los logros abajo para previsualizar sus partículas.</strong>
              </p>
              <div 
                className="sistema-cmd" 
                onClick={() => handleCopyCmd(sys.command)} 
                style={{ cursor: 'pointer' }} 
                data-fx-tooltip="Click para copiar el comando"
              >
                <span className="cmd-prompt">{'>'}</span>
                <code className="cmd-text">{sys.command}</code>
                <span className="cmd-cursor" aria-hidden="true" />
              </div>
              <button
                className={`btn-effects-toggle ${openEffects ? 'open' : ''}`}
                onClick={() => setOpenEffects(v => !v)}
              >
                {openEffects ? '[ OCULTAR EFECTOS ]' : '[ VER BIBLIOTECA DE EFECTOS ]'}
              </button>
              {openEffects && (
                <div className="effects-list">
                  {sys.effects.map((ef, i) => (
                    <div 
                      key={i} 
                      className="effect-row" 
                      onClick={() => spawnParticles(ef.type, ef.name)}
                      style={{ cursor: 'pointer' }}
                      data-fx-tooltip="Click para previsualizar partículas"
                    >
                      <div className="effect-main-info">
                        <span className="effect-name">{ef.name}</span>
                        <span className="effect-ach">{ef.ach}</span>
                      </div>
                      <div className="effect-desc">{ef.desc}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {sys.features && (
            <div className="sistema-features">
              {sys.features.map((f, i) => (
                <div key={i} className="feature-row">
                  <span className="feature-icon">{f.icon}</span>
                  <div>
                    <strong>{f.label}:</strong>
                    <span className="feature-val"> {f.val}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
};

// ═══════════════════════════════════════════════════
//  TAB: HITOS (Holographic Foil Collectible Cards)
// ═══════════════════════════════════════════════════

const HitoHoloCard = ({ hito }) => {
  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    e.currentTarget.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty('--rx', `${((0.5 - py) * 14).toFixed(2)}deg`);
    e.currentTarget.style.setProperty('--ry', `${((px - 0.5) * 16).toFixed(2)}deg`);
  };

  const handleLeave = (e) => {
    e.currentTarget.style.setProperty('--rx', '0deg');
    e.currentTarget.style.setProperty('--ry', '0deg');
    e.currentTarget.style.setProperty('--mx', '50%');
    e.currentTarget.style.setProperty('--my', '50%');
  };

  return (
    <div
      className={`hito-holo-card hito-accent-${hito.accent}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="hito-holo-foil" aria-hidden="true" />
      <div className="hito-holo-glare" aria-hidden="true" />
      <div className="hito-holo-inner">
        <div className="hito-holo-top">
          <span className="hito-code">{hito.code}</span>
          <span className="hito-rarity">{hito.rarity}</span>
        </div>
        <div className="hito-emblem" aria-hidden="true">{hito.icon}</div>
        <h3 className="hito-title">{hito.title}</h3>
        <p className="hito-desc">{hito.desc}</p>
        <div className="hito-footer">
          <span className="hito-date">{hito.date}</span>
          <span className="hito-stat">{hito.stat}</span>
        </div>
      </div>
    </div>
  );
};

const HitosTab = () => (
  <div className="hitos-wrapper">
    <div className="hitos-header">
      <h2><span className="txt-blink">_</span>MUSEO_DEL_NODO // HITOS</h2>
      <p>Archivo holográfico del mapa permanente ({MAP_ACTIVE_DAYS} días activo · 0 resets). Pasá el cursor sobre cada carta.</p>
    </div>
    <div className="hitos-grid">
      {HITOS_DATA.map((h) => <HitoHoloCard key={h.id} hito={h} />)}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════
//  TAB: DESCARGAS
// ═══════════════════════════════════════════════════

const STEPS = [
  {
    num: '01', accent: 'gold', title: 'Instalar Fabric Loader (Opcional)',
    desc: <>Descargá el instalador universal y seleccioná la versión <strong>26.4</strong>. <span style={{fontSize: '0.82rem', color: '#888'}}>(Si preferís jugar sin mods, podés entrar directo con Minecraft 26.4 Vanilla).</span></>,
    action: { href: 'https://fabricmc.net/use/installer/', label: '[ RUN fabric_installer.exe ]', cls: 'btn-step-secondary' },
  },
  {
    num: '02', accent: 'purple', title: 'Descargar pack de mods (Opcional)',
    desc: (
      <>
        Pack recomendado 26.4. Descomprimir en <code>%appdata%/.minecraft/mods</code>.
        <br/>
        <span style={{fontSize: '0.8rem', color: '#888'}}>Aclaración: Ningún mod es obligatorio para entrar al servidor. Si instalás el pack, dentro del juego tenés Mod Menu para activar o desactivar los que quieras.</span>
      </>
    ),
    action: { href: 'https://drive.google.com/file/d/1t7q5s_uWWzUxoYHvZSDC5i5uahZSNexj/view?usp=sharing', label: '[ DOWNLOAD mods 26.4.rar ]', cls: 'btn-step-primary' },
  },
  {
    num: '03', accent: 'green', title: 'Conectar al Nodo',
    desc: 'Abrí Minecraft 26.4 (Vanilla o con tu perfil de Fabric) y usá la IP del server:',
    action: { type: 'ip' },
  },
];

const DescargasTab = ({ onCopy }) => (
  <div className="descargas-wrapper">
    <div className="descargas-header">
      <h2><span className="txt-blink">_</span>PROTOCOL: INSTALL_CLIENT</h2>
      <p>Podés conectarte en Minecraft 26.4 Vanilla sin mods, o seguir estos pasos opcionales para mejorar el rendimiento y la experiencia.</p>
    </div>
    <div className="descargas-steps">
      {STEPS.map(step => (
        <Card
          key={step.num}
          className={`descarga-step border-${step.accent}`}
          style={{ '--step-color': `var(--accent-${step.accent})` }}
        >
          <div className="step-num">{step.num}</div>
          <div className="step-body">
            <h4>{step.title}</h4>
            <p>{step.desc}</p>
            {step.action.href && (
              <a
                href={step.action.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`btn-step ${step.action.cls}`}
              >
                {step.action.label}
              </a>
            )}
            {step.action.type === 'ip' && (
              <div className="ip-copy-row" onClick={onCopy} role="button" tabIndex={0}>
                <span className="ip-copy-addr">{SERVER_ADDRESS}</span>
                <span className="ip-copy-hint">_COPY</span>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  </div>
);

// ═══════════════════════════════════════════════════
//  TAB: SATÉLITE
// ═══════════════════════════════════════════════════

const SateliteTab = () => {
  const [showWarning, setShowWarning] = useState(true);
  const [mapStatus, setMapStatus] = useState('loading'); // 'loading', 'online', 'offline'

  useEffect(() => {
    let isMounted = true;
    const checkMapStatus = async () => {
      try {
        // Intenta hacer un fetch silencioso al puerto de BlueMap para ver si responde.
        // Usamos la ruta del proxy '/bluemap/' para saltarnos el bloqueo de Mixed Content de Vercel
        await fetch('/bluemap/', { mode: 'no-cors', cache: 'no-cache' });
        if (isMounted) setMapStatus('online');
      } catch (err) {
        if (isMounted) setMapStatus('offline');
      }
    };
    checkMapStatus();
    return () => { isMounted = false; };
  }, []);

  if (mapStatus === 'loading') {
    return (
      <div className="satelite-screen">
        <div className="satelite-content" style={{border: 'none', background: 'transparent'}}>
          <h2 className="satelite-title" style={{fontSize: '2rem', color: 'var(--accent-gold)'}}>ESTABLECIENDO ENLACE...</h2>
        </div>
      </div>
    );
  }

  if (mapStatus === 'offline') {
    return (
      <div className="satelite-screen">
        <div className="satelite-scanlines" aria-hidden="true" />
        <div className="satelite-noise"     aria-hidden="true" />
        <div className="satelite-spotlight" aria-hidden="true" />
        <div className="satelite-content">
          <p className="satelite-err-code">ERR_CONNECTION_REFUSED / MIXED_CONTENT</p>
          <h2 className="satelite-title glitch" data-text="SEÑAL PERDIDA">SEÑAL PERDIDA</h2>
          <p className="satelite-desc">
            El satélite cartográfico se encuentra temporalmente fuera de órbita o apagado.
            <br /><br />
            <span style={{color: '#ffaa00', fontSize: '0.85rem'}}>
              ⚠️ Si estás viendo esto en Vercel (HTTPS), el navegador bloquea la conexión interna al mapa (HTTP) por seguridad.
            </span>
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '25px', flexWrap: 'wrap' }}>
            <div className="satelite-reconnect" aria-live="polite" onClick={() => setMapStatus('loading')} style={{cursor: 'pointer'}}>
              <span className="rdot">.</span><span className="rdot">.</span><span className="rdot">.</span> REINTENTAR <span className="rdot">.</span><span className="rdot">.</span><span className="rdot">.</span>
            </div>
            <a href="/bluemap/" target="_blank" rel="noreferrer" className="satelite-reconnect" style={{cursor: 'pointer', textDecoration: 'none', color: 'var(--accent-gold)'}}>
              ABRIR EN NUEVA PESTAÑA ↗
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="satelite-screen active-map">
      <iframe 
        src="/bluemap/" 
        title="Mapa Satelital BlueMap"
        className="bluemap-iframe"
      />
      {showWarning && (
        <div className="satelite-warning-overlay">
          <div className="satelite-warning-header">
            <span className="warning-title">⚠️ AVISOS DEL SISTEMA</span>
            <button className="warning-close-btn" onClick={() => setShowWarning(false)} title="Cerrar avisos">X</button>
          </div>
          <div className="satelite-warning-body">
            <p><strong>[ DISPONIBILIDAD ]</strong><br/>El satélite no siempre está en órbita. Puede haber momentos de desconexión.</p>
            <p><strong>[ ACTUALIZACIONES ]</strong><br/>El mapa se actualiza cada semana con la copia de seguridad. Los cambios recientes en el mundo pueden no ser visibles de inmediato.</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════
//  TAB: PROYECTOS
// ═══════════════════════════════════════════════════

const MC_ASSETS_BASE = 'https://cdn.jsdelivr.net/gh/PrismarineJS/minecraft-assets@master/data/1.21.1';

// Paleta completa de 16 lanas de Minecraft con sus nombres en español
const WOOL_ITEMS = [
  { name: 'Lana Blanca', color: 'white' },
  { name: 'Lana Naranja', color: 'orange' },
  { name: 'Lana Magenta', color: 'magenta' },
  { name: 'Lana Azul Claro', color: 'light_blue' },
  { name: 'Lana Amarilla', color: 'yellow' },
  { name: 'Lana Lima', color: 'lime' },
  { name: 'Lana Rosa', color: 'pink' },
  { name: 'Lana Gris', color: 'gray' },
  { name: 'Lana Gris Claro', color: 'light_gray' },
  { name: 'Lana Cian', color: 'cyan' },
  { name: 'Lana Morada', color: 'purple' },
  { name: 'Lana Azul', color: 'blue' },
  { name: 'Lana Marrón', color: 'brown' },
  { name: 'Lana Verde', color: 'green' },
  { name: 'Lana Roja', color: 'red' },
  { name: 'Lana Negra', color: 'black' }
].map(item => ({
  name: item.name,
  url: `${MC_ASSETS_BASE}/blocks/${item.color}_wool.png`
}));

// Las 3 variantes de ranaluz
const FROGLIGHT_ITEMS = [
  { name: 'Ranaluz Ocre (Amarillo)', url: `${MC_ASSETS_BASE}/blocks/ochre_froglight_side.png` },
  { name: 'Ranaluz Perlada (Morado/Rosa)', url: `${MC_ASSETS_BASE}/blocks/pearlescent_froglight_side.png` },
  { name: 'Ranaluz Verdosa (Verde)', url: `${MC_ASSETS_BASE}/blocks/verdant_froglight_side.png` }
];

// Troncos de madera compatibles (cualquier árbol que no sea de 2x2: roble, abeto, abedul, jungla, acacia, cerezo, mangle, carmesí y distorsionado)
const LOG_ITEMS = [
  { name: 'Tronco de Roble', url: `${MC_ASSETS_BASE}/blocks/oak_log.png` },
  { name: 'Tronco de Abeto', url: `${MC_ASSETS_BASE}/blocks/spruce_log.png` },
  { name: 'Tronco de Abedul', url: `${MC_ASSETS_BASE}/blocks/birch_log.png` },
  { name: 'Tronco de Jungla (1x1)', url: `${MC_ASSETS_BASE}/blocks/jungle_log.png` },
  { name: 'Tronco de Acacia', url: `${MC_ASSETS_BASE}/blocks/acacia_log.png` },
  { name: 'Tronco de Cerezo', url: `${MC_ASSETS_BASE}/blocks/cherry_log.png` },
  { name: 'Tronco de Mangle', url: `${MC_ASSETS_BASE}/blocks/mangrove_log.png` },
  { name: 'Tallo Carmesí', url: `${MC_ASSETS_BASE}/blocks/crimson_stem.png` },
  { name: 'Tallo Distorsionado', url: `${MC_ASSETS_BASE}/blocks/warped_stem.png` }
];

// Drops de brujas (botellas de cristal, palos, polvo de glowstone, redstone, pólvora, ojo de araña y azúcar)
const WITCH_ITEMS = [
  { name: 'Botella de Cristal', url: `${MC_ASSETS_BASE}/items/glass_bottle.png` },
  { name: 'Palo', url: `${MC_ASSETS_BASE}/items/stick.png` },
  { name: 'Polvo de Glowstone', url: `${MC_ASSETS_BASE}/items/glowstone_dust.png` },
  { name: 'Polvo de Redstone', url: `${MC_ASSETS_BASE}/items/redstone.png` },
  { name: 'Pólvora', url: `${MC_ASSETS_BASE}/items/gunpowder.png` },
  { name: 'Ojo de Araña', url: `${MC_ASSETS_BASE}/items/spider_eye.png` },
  { name: 'Azúcar', url: `${MC_ASSETS_BASE}/items/sugar.png` }
];

// Gravedad (arena, grava, concreto blanco)
const GRAVITY_ITEMS = [
  { name: 'Arena', url: `${MC_ASSETS_BASE}/blocks/sand.png` },
  { name: 'Grava', url: `${MC_ASSETS_BASE}/blocks/gravel.png` },
  { name: 'Polvo de Cemento Blanco', url: `${MC_ASSETS_BASE}/blocks/white_concrete_powder.png` }
];

// Pólvora y caña
const GUNPOWDER_CANE_ITEMS = [
  { name: 'Pólvora', url: `${MC_ASSETS_BASE}/items/gunpowder.png` },
  { name: 'Caña de Azúcar', url: `${MC_ASSETS_BASE}/items/sugar_cane.png` }
];

// Mobs clásica
const MOBS_ITEMS = [
  { name: 'Carne Podrida', url: `${MC_ASSETS_BASE}/items/rotten_flesh.png` },
  { name: 'Hueso', url: `${MC_ASSETS_BASE}/items/bone.png` },
  { name: 'Flecha', url: `${MC_ASSETS_BASE}/items/arrow.png` },
  { name: 'Pólvora', url: `${MC_ASSETS_BASE}/items/gunpowder.png` },
  { name: 'Hilo', url: `${MC_ASSETS_BASE}/items/string.png` }
];

// Raids
const RAID_ITEMS = [
  { name: 'Tótem de Inmortalidad', url: `${MC_ASSETS_BASE}/items/totem_of_undying.png` },
  { name: 'Esmeralda', url: `${MC_ASSETS_BASE}/items/emerald.png` }
];

// Oro & bartering
const GOLD_ITEMS = [
  { name: 'Lingote de Oro', url: `${MC_ASSETS_BASE}/items/gold_ingot.png` },
  { name: 'Pepita de Oro', url: `${MC_ASSETS_BASE}/items/gold_nugget.png` }
];

// Abejas
const BEE_ITEMS = [
  { name: 'Panal de Cera', url: `${MC_ASSETS_BASE}/items/honeycomb.png` },
  { name: 'Botella de Miel', url: `${MC_ASSETS_BASE}/items/honey_bottle.png` }
];

const PROJECTS_DATA = [
  // ── 1. COMPLETADAS AL 100% (10 proyectos) ──
  {
    id: 'granja-endermans',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Endermans',
    sub: 'Generador masivo de experiencia y perlas de ender en el vacío del End',
    mcIcon: `${MC_ASSETS_BASE}/items/ender_pearl.png`,
    author: 'NaviFFx',
    rate: 'Nivel 1→30 en ~30s · ~40.000 perlas/h',
    coords: 'El End, al lado de la isla principal',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Funcionando al máximo rendimiento. Repara armaduras y herramientas de nivel 1 a 30 en segundos.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'granja-ranaluz',
    stage: 'hechos',
    type: 'decoracion',
    title: 'Granja de Ranaluz (Froglight)',
    sub: 'Producción de bloques de luz en sus 3 variantes (Verde, Ocre y Perlado)',
    mcIcon: `${MC_ASSETS_BASE}/blocks/ochre_froglight_side.png`,
    mcIcons: FROGLIGHT_ITEMS,
    author: 'NaviFFx',
    rate: '~2.400 bloques/h (3 colores)',
    coords: 'X: -219, Y: 256, Z: -592 [Techo Nether]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Ranas y magma cubes automatizados en el Nether para iluminación estética de construcciones.',
    pending: null,
    tags: ['Operativa', 'Decoracion']
  },
  {
    id: 'granja-shulkers',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Shulkers',
    sub: 'Clonación automática de shulkers para cajas y almacenamiento ilimitado',
    mcIcon: `${MC_ASSETS_BASE}/items/shulker_shell.png`,
    author: 'NaviFFx',
    rate: '~450 caparazones/h (~225 cajas/h)',
    coords: 'X: 507, Y: 85, Z: -2109 [The End]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Mecanismo de clonación y recolección de caparazones 100% operativo.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'granja-withers-bedrock',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Withers + Killer Bedrock',
    sub: 'Granja de cabezas en fortaleza y asfixia automática del Wither en el portal',
    mcIcon: `${MC_ASSETS_BASE}/items/nether_star.png`,
    author: 'NaviFFx',
    rate: '~120 cabezas/h · ~35 estrellas/h',
    coords: 'X: -11280, Y: 212, Z: 15793 [Techo Nether]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Generación de calaveras y cámara de matanza automática bajo la bedrock del End sin riesgo de explosión. Beacons infinitos.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'granja-brujas',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Brujas',
    sub: 'Suministro industrial de consumibles de redstone, alquimia y pólvora',
    mcIcon: `${MC_ASSETS_BASE}/items/potion.png`,
    mcIcons: WITCH_ITEMS,
    author: 'NaviFFx',
    rate: '~3.800 items/h (7 drops de bruja)',
    coords: 'X: 349, Y: 190, Z: 2756 [Overworld]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Totalmente funcional. Abastece botellas, palos, glowstone, redstone, pólvora, ojos de araña y azúcar.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'granja-polvora-cana',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Pólvora & Caña de Azúcar',
    sub: 'Producción continua para suministro infinito de cohetes para élitros y papel',
    mcIcon: `${MC_ASSETS_BASE}/items/gunpowder.png`,
    mcIcons: GUNPOWDER_CANE_ITEMS,
    author: 'ToddyOwO',
    rate: '~1.500 pólvora/h · ~2.000 caña/h',
    coords: 'X: -1631, Y: 66, Z: -94 [Overworld]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Creepers y caña de azúcar automatizados. Cohetes de vuelo garantizados 24/7.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'granja-lana',
    stage: 'hechos',
    type: 'decoracion',
    title: 'Granja de Lana (16 Colores)',
    sub: 'Esquila automática con dispensadores para todos los tintes del juego',
    mcIcon: `${MC_ASSETS_BASE}/blocks/white_wool.png`,
    mcIcons: WOOL_ITEMS,
    author: 'ToddyOwO',
    rate: '~1.800 lanas/h (16 variantes)',
    coords: 'X: -1704, Y: 70, Z: -30 [Overworld]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Estación con módulos para los 16 colores de ovejas. Almacenamiento clasificado.',
    pending: null,
    tags: ['Operativa', 'Decoracion']
  },
  {
    id: 'granja-cobble-x4',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Cobblestone x4',
    sub: 'Generador cuádruple de adoquín a alta velocidad con cámara de TNT',
    mcIcon: `${MC_ASSETS_BASE}/blocks/cobblestone.png`,
    author: 'NaviFFx',
    rate: '~18.000 bloques/h',
    coords: 'X: -1858, Y: 88, Z: 54 [Overworld]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Producción masiva de roca y adoquín para megaconstrucciones.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'granja-maderas',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Granja de Maderas (Cualquier árbol no 2x2)',
    sub: 'Cultivo de árboles con recolector y rotura continua de troncos (9 variedades)',
    mcIcon: `${MC_ASSETS_BASE}/blocks/oak_log.png`,
    mcIcons: LOG_ITEMS,
    author: 'NaviFFx',
    rate: '~7.500 troncos/h (Todos los árboles excepto 2x2)',
    coords: 'X: -1717, Y: 76, Z: 102 [Overworld]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Sistema funcional para cultivar cualquier tipo de árbol compatible (roble, abeto, abedul, jungla 1x1, acacia, cerezo, mangle, tallo carmesí y tallo distorsionado).',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },
  {
    id: 'superhorno-alfombras',
    stage: 'hechos',
    type: 'tecnico',
    title: 'Superhorno + Duper de Alfombras',
    sub: 'Batería industrial de fundición con combustible infinito automático',
    mcIcon: `${MC_ASSETS_BASE}/blocks/furnace_front_on.png`,
    author: 'NaviFFx',
    rate: '64 ítems por tanda en segundos',
    coords: 'X: -1782, Y: 73, Z: 30 [Overworld]',
    statusBadge: 'badge-green',
    statusText: '100% OPERATIVA',
    progress: 100,
    accent: 'green',
    notes: 'Distribución equilibrada en múltiples hornos con alfombras infinitas como combustible.',
    pending: null,
    tags: ['Operativa', 'Tecnico']
  },

  // ── 2. CON MEJORAS DE ALMACENAMIENTO PENDIENTES (5 proyectos) ──
  {
    id: 'granja-hierro-waifu',
    stage: 'mejora',
    type: 'tecnico',
    title: 'Granja de Hierro W.A.I.F.U.',
    sub: 'La granja de hierro más potente del servidor',
    mcIcon: `${MC_ASSETS_BASE}/items/iron_ingot.png`,
    author: 'NaviFFx',
    rate: '~2.200 lingotes de hierro/h',
    coords: 'X: -1806, Y: 63, Z: 98 [Overworld]',
    statusBadge: 'badge-gold',
    statusText: 'OPERATIVA · ALMACENAMIENTO BÁSICO',
    progress: 80,
    accent: 'gold',
    notes: 'Módulos de generación de golems funcionando al 100% de tasa de producción.',
    pending: 'Reemplazar el almacenamiento básico actual por un clasificador masivo con descarga y empaquetador automático de shulkers.',
    tags: ['Operativa', 'EnMejora', 'Tecnico']
  },
  {
    id: 'duper-gravedad',
    stage: 'mejora',
    type: 'tecnico',
    title: 'Duper de Gravedad (Grava / Arena / Concreto)',
    sub: 'Duplicador sincronizado vía portal del End para bloques constructivos',
    mcIcon: `${MC_ASSETS_BASE}/blocks/sand.png`,
    mcIcons: GRAVITY_ITEMS,
    author: 'NaviFFx',
    rate: '~9.000 bloques de gravedad/h',
    coords: 'X: -4432, Y: -19, Z: 2062 [Overworld] · Recolección: Plataforma del End al lado de Endermans',
    statusBadge: 'badge-gold',
    statusText: 'OPERATIVA · ALMACENAMIENTO BÁSICO',
    progress: 75,
    accent: 'gold',
    notes: 'Mecanismo de empuje por el portal funcionando.',
    pending: 'Modernizar y ampliar el sistema de almacenamiento en la plataforma del End para evitar desbordes de entidades.',
    tags: ['Operativa', 'EnMejora', 'Tecnico']
  },
  {
    id: 'granja-mobs-clasica',
    stage: 'mejora',
    type: 'tecnico',
    title: 'Granja de Mobs Clásica',
    sub: 'Generador de mobs hostiles clásico de toda la vida en el Overworld',
    mcIcon: `${MC_ASSETS_BASE}/items/rotten_flesh.png`,
    mcIcons: MOBS_ITEMS,
    author: 'NaviFFx',
    rate: '~1.800 drops varios/h',
    coords: 'X: -1909, Y: 72, Z: 108 [Overworld]',
    statusBadge: 'badge-gold',
    statusText: 'OPERATIVA · ALMACENAMIENTO BÁSICO',
    progress: 70,
    accent: 'gold',
    notes: 'Caída de mobs y recolección funcionando.',
    pending: 'Ampliar el sistema de almacenamiento para la acumulación masiva de drops y restos.',
    tags: ['Operativa', 'EnMejora', 'Tecnico']
  },
  {
    id: 'granja-raids',
    stage: 'mejora',
    type: 'tecnico',
    title: 'Granja de Raids & Invasiones',
    sub: 'Granja de invasores para tótems de inmortalidad y esmeraldas masivas',
    mcIcon: `${MC_ASSETS_BASE}/items/totem_of_undying.png`,
    mcIcons: RAID_ITEMS,
    author: 'NaviFFx',
    rate: '~1.200 tótems/h · Esmeraldas infinitas',
    coords: 'X: -2073, Y: 63, Z: -16 [Overworld]',
    statusBadge: 'badge-gold',
    statusText: 'OPERATIVA · ALMACENAMIENTO & 1.21',
    progress: 65,
    accent: 'gold',
    notes: 'Estructura de raid operativa.',
    pending: 'Ampliar el almacenamiento y construir una granja de botellas ominosas para el nuevo sistema 1.21+ de eventos de raid.',
    tags: ['Operativa', 'EnMejora', 'Tecnico']
  },
  {
    id: 'trading-hall-multiple',
    stage: 'mejora',
    type: 'decoracion',
    title: 'Trading Hall Múltiple',
    sub: 'Salón de comercio con aldeanos de todas las profesiones y descuentos',
    mcIcon: `${MC_ASSETS_BASE}/items/emerald.png`,
    author: 'NaviFFx',
    rate: 'Descuentos 1:1 · Todos los encantamientos',
    coords: null,
    statusBadge: 'badge-gold',
    statusText: 'OPERATIVA · AMPLIACIÓN PENDIENTE',
    progress: 50,
    accent: 'gold',
    notes: 'Aldeanos principales y puestos de trabajo iniciales.',
    pending: 'Construir el salón múltiple organizado con sistema de curación/descuento de aldeanos zombi y catálogo de encantamientos.',
    tags: ['Operativa', 'EnMejora', 'Decoracion']
  },

  // ── 3. PLANIFICADAS A FUTURO (8 proyectos) ──
  {
    id: 'granja-abejas',
    stage: 'futuro',
    type: 'tecnico',
    title: 'Granja de Abejas',
    sub: 'Extracción automatizada de miel y panales de cera',
    mcIcon: `${MC_ASSETS_BASE}/items/honeycomb.png`,
    mcIcons: BEE_ITEMS,
    author: 'NaviFFx',
    rate: '~1.400 panales & frascos miel/h',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PRIORITARIO',
    progress: 10,
    accent: 'purple',
    notes: 'Prioritario para cera de bloques y miel para mecanismos de redstone.',
    pending: 'Construcción de colmenas automáticas con tijeras y botellas de cristal.',
    tags: ['Pendiente', 'Tecnico']
  },
  {
    id: 'granja-oro-bartering',
    stage: 'futuro',
    type: 'tecnico',
    title: 'Granja de Oro & Bartering',
    sub: 'Zombie Piglins en el techo del Nether y trueques con piglins',
    mcIcon: `${MC_ASSETS_BASE}/items/gold_ingot.png`,
    mcIcons: GOLD_ITEMS,
    author: 'NaviFFx',
    rate: '~4.500 pepitas/oro/h · Trueques masivos',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 10,
    accent: 'purple',
    notes: 'XP de nivel 1 a 30 en segundos, lingotes de oro infinitos y trueques automatizados.',
    pending: 'Apertura de portal en el techo del bedrock y construcción de plataformas circulares.',
    tags: ['Pendiente', 'Tecnico']
  },
  {
    id: 'granja-cobre',
    stage: 'futuro',
    type: 'tecnico',
    title: 'Granja de Cobre',
    sub: 'Abastecimiento de cobre para bloques decorativos, pararrayos y lámparas',
    mcIcon: `${MC_ASSETS_BASE}/items/copper_ingot.png`,
    author: 'NaviFFx',
    rate: '~2.000 lingotes cobre/h',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 10,
    accent: 'purple',
    notes: 'Fuente continua de cobre para proyectos constructivos.',
    pending: 'Diseño del módulo de spawn.',
    tags: ['Pendiente', 'Tecnico']
  },
  {
    id: 'granja-tridentes',
    stage: 'futuro',
    type: 'tecnico',
    title: 'Granja de Tridentes',
    sub: 'Ahogados (Drowneds) para tridentes, conchas de nautilus y cobre',
    mcIcon: `${MC_ASSETS_BASE}/items/trident.png`,
    author: 'NaviFFx',
    rate: '~30 tridentes/h · Nautilus masivo',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 5,
    accent: 'purple',
    notes: 'Para equipamiento de tridentes con Propulsión Acuática (Riptide) y Canalización.',
    pending: 'Localización de río / bioma oceánico óptimo.',
    tags: ['Pendiente', 'Tecnico']
  },
  {
    id: 'granja-tinta',
    stage: 'futuro',
    type: 'decoracion',
    title: 'Granja de Tinta (Tinte Negro)',
    sub: 'Calamares automáticos para suministro masivo de tinte negro',
    mcIcon: `${MC_ASSETS_BASE}/items/ink_sac.png`,
    author: 'NaviFFx',
    rate: '~2.500 sacos de tinta/h',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 5,
    accent: 'purple',
    notes: 'Imprescindible para teñir concreto negro, lanas y carteles.',
    pending: 'Vaciado y acondicionamiento de cuadrante acuático.',
    tags: ['Pendiente', 'Decoracion']
  },
  {
    id: 'granja-basalto',
    stage: 'futuro',
    type: 'decoracion',
    title: 'Granja de Basalto',
    sub: 'Generador ultra veloz de basalto con hielo azul y tierra de almas',
    mcIcon: `${MC_ASSETS_BASE}/blocks/basalt_side.png`,
    author: 'NaviFFx',
    rate: '~12.000 bloques/h',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 5,
    accent: 'purple',
    notes: 'Bloques de basalto pulido para arquitectura y pavimentos.',
    pending: 'Montaje del circuito de empuje de pistones y cámara TNT.',
    tags: ['Pendiente', 'Decoracion']
  },
  {
    id: 'granja-slime',
    stage: 'futuro',
    type: 'tecnico',
    title: 'Granja de Slime',
    sub: 'Chunk de slimes acondicionado para bolas de slime masivas',
    mcIcon: `${MC_ASSETS_BASE}/items/slime_ball.png`,
    author: 'NaviFFx',
    rate: '~3.200 bolas de slime/h',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 5,
    accent: 'purple',
    notes: 'Recurso esencial para pistones pegajosos, bloques de slime y máquinas voladoras.',
    pending: 'Excavación y delimitación del slime chunk.',
    tags: ['Pendiente', 'Tecnico']
  },
  {
    id: 'granja-xp-silverfish',
    stage: 'futuro',
    type: 'tecnico',
    title: 'Granja de XP de Silverfish',
    sub: 'Multiplicación express de lepisinas mediante infestación de piedra',
    mcIcon: `${MC_ASSETS_BASE}/items/experience_bottle.png`,
    author: 'NaviFFx',
    rate: 'Nivel 1→50 en <15s (XP explosiva)',
    coords: null,
    statusBadge: 'badge-purple',
    statusText: 'PLANIFICADA',
    progress: 5,
    accent: 'purple',
    notes: 'Método técnico de generación de XP instantánea con pociones de daño.',
    pending: 'Captura y contención de silverfish base.',
    tags: ['Pendiente', 'Tecnico']
  }
];

// Componente de ranuras de inventario con scroll/marquee continuo automático y cartelito flotante nativo de Minecraft
const AutoScrollingSlots = ({ items }) => {
  const [hoveredItem, setHoveredItem] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const barRef = useRef(null);

  const handleMouseEnter = (item, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = barRef.current?.getBoundingClientRect() || rect;
    setHoveredItem(typeof item === 'string' ? item : item.name);
    // Posición centrada sobre el slot pero relativa a la barra para no cortarse con overflow
    setTooltipPos({
      x: rect.left - parentRect.left + rect.width / 2,
      y: rect.top - parentRect.top - 10
    });
  };

  const handleMouseLeave = () => {
    setHoveredItem(null);
  };

  // Si tiene más de 6 ítems (como las 16 lanas), duplicamos para el loop infinito continuo de marquesina
  const needsScroll = items.length > 5;
  const displayItems = needsScroll ? [...items, ...items] : items;

  return (
    <div className="proyecto-slots-bar" ref={barRef}>
      <span className="slots-label">DROPS:</span>
      
      <div className="slots-viewport">
        <div className={`slots-marquee-track ${needsScroll ? 'is-marquee' : ''}`}>
          {displayItems.map((item, idx) => {
            const itemUrl = typeof item === 'string' ? item : item.url;
            const itemName = typeof item === 'string' ? `Ítem #${(idx % items.length) + 1}` : item.name;
            return (
              <div 
                key={idx} 
                className="mc-inv-slot"
                onMouseEnter={(e) => handleMouseEnter(item, e)}
                onMouseLeave={handleMouseLeave}
              >
                <img 
                  src={itemUrl} 
                  alt={itemName} 
                  className="mc-pixel-icon slot-icon" 
                  loading="lazy" 
                  decoding="async" 
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Cartelito flotante estilo Minecraft posicionado fuera del viewport para evitar recortes */}
      {hoveredItem && (
        <div 
          className="mc-slot-tooltip mc-slot-tooltip--active"
          style={{ 
            left: `${tooltipPos.x}px`, 
            top: `${tooltipPos.y}px`,
            transform: 'translate(-50%, -100%)'
          }}
        >
          <span className="mc-tooltip-name">{hoveredItem}</span>
        </div>
      )}
    </div>
  );
};

const ProyectosTab = ({ onCopy, onOpenPlayerModal }) => {
  const [filter, setFilter] = useState('all');

  const operativasList = PROJECTS_DATA.filter(p => p.stage === 'hechos' || p.stage === 'mejora');
  const mejoraList = PROJECTS_DATA.filter(p => p.stage === 'mejora');
  const futuroList = PROJECTS_DATA.filter(p => p.stage === 'futuro');

  const filteredProjects = PROJECTS_DATA.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'operativas') return p.stage === 'hechos' || p.stage === 'mejora';
    if (filter === 'mejora') return p.stage === 'mejora';
    if (filter === 'futuro') return p.stage === 'futuro';
    if (filter === 'tecnico') return p.type === 'tecnico';
    if (filter === 'decoracion') return p.type === 'decoracion';
    return true;
  });

  const handleCopyCoord = (coords, title) => {
    if (onCopy) {
      onCopy(coords, `Coordenadas de "${title}" copiadas`);
    } else {
      navigator.clipboard?.writeText(coords);
    }
  };

  return (
    <div className="proyectos-wrapper">
      <div className="proyectos-header">
        <h2><span className="txt-blink">_</span>INFRASTRUCTURE & PROJECTS</h2>
        <p>Bitácora de granjas técnicas, automatizaciones y megaconstrucciones del Nodo.</p>

        {/* ── KPI RESUMEN SUPERIOR ── */}
        <div className="proyectos-kpi-bar">
          <div className="kpi-card kpi-green" onClick={() => setFilter('operativas')} style={{ cursor: 'pointer' }}>
            <span className="kpi-val">{operativasList.length}</span>
            <div className="kpi-info">
              <strong>OPERATIVAS</strong>
              <span>100% o en mejora</span>
            </div>
            <span className="kpi-badge">✔ OPERATIVAS</span>
          </div>

          <div className="kpi-card kpi-gold" onClick={() => setFilter('mejora')} style={{ cursor: 'pointer' }}>
            <span className="kpi-val">{mejoraList.length}</span>
            <div className="kpi-info">
              <strong>EN MEJORA</strong>
              <span>Almacenamiento básico</span>
            </div>
            <span className="kpi-badge">⚠️ POR AMPLIAR</span>
          </div>

          <div className="kpi-card kpi-purple" onClick={() => setFilter('futuro')} style={{ cursor: 'pointer' }}>
            <span className="kpi-val">{futuroList.length}</span>
            <div className="kpi-info">
              <strong>A FUTURO</strong>
              <span>Próximas construcciones</span>
            </div>
            <span className="kpi-badge">🚀 PLANIFICADAS</span>
          </div>
        </div>

        {/* ── APARTADO SUPERIOR DESTACADO: GRANJAS OPERATIVAS (100% + EN MEJORA) ── */}
        <div className="proyectos-completed-showcase">
          <div className="showcase-head">
            <span className="showcase-tag">✨ SECCIÓN DESTACADA</span>
            <h3>GRANJAS OPERATIVAS ({operativasList.length})</h3>
            <p>Infraestructura construida y produciendo recursos en el servidor (al 100% o con mejoras pendientes).</p>
          </div>
          <div className="showcase-chips-grid">
            {operativasList.map(item => (
              <div 
                key={item.id} 
                className={`showcase-chip ${item.stage === 'mejora' ? 'chip-mejora' : ''}`}
                onClick={() => {
                  setFilter('operativas');
                  setTimeout(() => {
                    document.getElementById(`proj-${item.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 50);
                }}
              >
                <img 
                  src={item.mcIcon} 
                  alt={item.title} 
                  className="mc-pixel-icon showcase-mc-icon" 
                  loading="lazy" 
                  decoding="async" 
                />
                <span className="showcase-chip-title">{item.title}</span>
                <span className={`showcase-chip-check ${item.stage === 'mejora' ? 'check-mejora' : ''}`}>
                  {item.stage === 'mejora' ? '⚠️' : '✔'}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        {/* ── BARRA DE FILTROS ── */}
        <div className="proyectos-filter-bar">
          <button 
            className={`proyectos-filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            TODOS ({PROJECTS_DATA.length})
          </button>
          <button 
            className={`proyectos-filter-btn ${filter === 'operativas' ? 'active' : ''}`}
            onClick={() => setFilter('operativas')}
          >
            ✔ OPERATIVAS ({operativasList.length})
          </button>
          <button 
            className={`proyectos-filter-btn ${filter === 'mejora' ? 'active' : ''}`}
            onClick={() => setFilter('mejora')}
          >
            ⚠️ EN MEJORA ({mejoraList.length})
          </button>
          <button 
            className={`proyectos-filter-btn ${filter === 'futuro' ? 'active' : ''}`}
            onClick={() => setFilter('futuro')}
          >
            🚀 A FUTURO ({futuroList.length})
          </button>
          <button 
            className={`proyectos-filter-btn ${filter === 'tecnico' ? 'active' : ''}`}
            onClick={() => setFilter('tecnico')}
          >
            ⚡ TÉCNICO ({PROJECTS_DATA.filter(p => p.type === 'tecnico').length})
          </button>
          <button 
            className={`proyectos-filter-btn ${filter === 'decoracion' ? 'active' : ''}`}
            onClick={() => setFilter('decoracion')}
          >
            🎨 DECORACIÓN ({PROJECTS_DATA.filter(p => p.type === 'decoracion').length})
          </button>
        </div>
      </div>

      <div className="proyectos-grid">
        {filteredProjects.map(proj => (
          <Card key={proj.id} id={`proj-${proj.id}`} className={`proyecto-card border-${proj.accent}`}>
            <div className="proyecto-head">
              <div className="proyecto-icon-wrap">
                <img 
                  src={proj.mcIcon} 
                  alt={proj.title} 
                  className="mc-pixel-icon" 
                  loading="lazy" 
                  decoding="async" 
                />
              </div>
              <div className="proyecto-title-block">
                <div className="proyecto-cat-row">
                  <span className={`mc-badge ${proj.statusBadge}`}>{proj.statusText}</span>
                </div>
                <h3 className="proyecto-title">{proj.title}</h3>
                <p className="proyecto-sub">{proj.sub}</p>
              </div>
            </div>

            {/* Ranura / Slots de Inventario estilo Minecraft con marquee/scroll automático y cartel flotante oficial */}
            {proj.mcIcons && proj.mcIcons.length > 1 && (
              <AutoScrollingSlots items={proj.mcIcons} />
            )}

            {/* Fila compacta de metadatos HUD: Creador, Producción y Coords */}
            <div className="proyecto-meta-row">
              <button 
                type="button"
                className="proyecto-meta-chip meta-builder" 
                title={`Ver perfil y obras de ${proj.author}`}
                onClick={() => onOpenPlayerModal && onOpenPlayerModal(proj.author)}
              >
                <span className="meta-builder-label">Autor:</span>
                <img 
                  src={`https://minotar.net/helm/${proj.author}/24.png`}
                  alt={proj.author}
                  className="meta-builder-avatar"
                  onError={(e) => { e.currentTarget.src = 'https://minotar.net/helm/Steve/24.png'; }}
                />
                <span className="meta-builder-name">{proj.author}</span>
              </button>

              {proj.rate && (
                <div className="proyecto-meta-chip meta-rate" title="Rendimiento estimado">
                  <span className="meta-icon">⚡</span>
                  <span className="meta-rate-val">{proj.rate}</span>
                </div>
              )}

              {proj.coords && (
                <button 
                  type="button"
                  className="proyecto-meta-chip meta-coords"
                  title="Click para copiar coordenadas"
                  onClick={() => handleCopyCoord(proj.coords, proj.title)}
                >
                  <span className="meta-icon">📍</span>
                  <span className="meta-coords-val">{proj.coords}</span>
                  <span className="meta-coords-copy">_COPY</span>
                </button>
              )}
            </div>

            {/* Progreso */}
            <div className="proyecto-progress-block">
              <div className="proyecto-progress-labels">
                <span>Estado de obra</span>
                <strong>{proj.progress}%</strong>
              </div>
              <div className="proyecto-progress-bar">
                <div 
                  className={`proyecto-progress-fill fill-${proj.accent}`} 
                  style={{ width: `${proj.progress}%` }} 
                />
              </div>
            </div>

            {/* Estado actual */}
            <div className="proyecto-body">
              <div className="proyecto-desc-row">
                <span className="desc-dot">✔</span>
                <p><strong>Estado:</strong> {proj.notes}</p>
              </div>

              {/* Alerta de pendiente / mejora */}
              {proj.pending && (
                <div className="proyecto-pending-box">
                  <span className="pending-icon">⚠️</span>
                  <div>
                    <strong>Próxima mejora planificada:</strong>
                    <p>{proj.pending}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Tags limpios */}
            <div className="proyecto-tags">
              {proj.tags.map(t => (
                <span key={t} className={`proyecto-tag tag-${t.toLowerCase()}`}>#{t}</span>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════
//  TAB: GALERÍA
// ═══════════════════════════════════════════════════
const GaleriaTab = () => {
  const [currentShader, setCurrentShader] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentLightbox, setCurrentLightbox] = useState(1);

  const shaderPairs = [
    { b: "/gallery/shaders/Shaders 1.png", a: "/gallery/shaders/Shaders 2.png", t: "Toma 1" },
    { b: "/gallery/shaders/Shaders 3.png", a: "/gallery/shaders/Shaders 4.png", t: "Toma 2" },
    { b: "/gallery/shaders/Shaders 5.png", a: "/gallery/shaders/Shaders 6.png", t: "Toma 3" },
    { b: "/gallery/shaders/Shaders 7.png", a: "/gallery/shaders/Shaders 8.png", t: "Toma 4" },
    { b: "/gallery/shaders/Shaders 9.png", a: "/gallery/shaders/Shaders 10.png", t: "Toma 5" },
    { b: "/gallery/shaders/Shaders 11.png", a: "/gallery/shaders/Shaders 12.png", t: "Toma 6" },
    { b: "/gallery/shaders/Shaders 13.png", a: "/gallery/shaders/Shaders 14.png", t: "Toma 7A" },
    { b: "/gallery/shaders/Shaders 13.png", a: "/gallery/shaders/Shaders 15.png", t: "Toma 7B" },
  ];

  const nextShader = () => setCurrentShader(s => (s + 1) % shaderPairs.length);
  const prevShader = () => setCurrentShader(s => (s === 0 ? shaderPairs.length - 1 : s - 1));

  const openLightbox = (num) => {
    setCurrentLightbox(num);
    setLightboxOpen(true);
  };
  const closeLightbox = () => setLightboxOpen(false);
  const nextLightbox = (e) => { e.stopPropagation(); setCurrentLightbox(s => s === 9 ? 1 : s + 1); };
  const prevLightbox = (e) => { e.stopPropagation(); setCurrentLightbox(s => s === 1 ? 9 : s - 1); };

  return (
    <div className="galeria-tab animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* SECCIÓN SHADERS */}
      <div className="mc-panel" style={{ 
          padding: '2rem', 
          borderRadius: '16px', 
          background: 'linear-gradient(145deg, rgba(30, 20, 40, 0.4) 0%, rgba(10, 5, 20, 0.7) 100%)', 
          backdropFilter: 'blur(12px)', 
          border: '1px solid rgba(255,255,255,0.03)', 
          borderTop: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5), inset 0 0 40px rgba(0,0,0,0.4)',
          position: 'relative'
        }}>
        <h2 className="mc-section-title" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          ✨ <span>Comparativa</span> Shaders
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '20px', fontSize: '1rem' }}>
          Desliza la barra central para comparar el juego base con los shaders instalados. ({currentShader + 1} de {shaderPairs.length})
        </p>

        <div className="shader-carousel-container" style={{ position: 'relative', width: '100%', margin: '0 auto' }}>
          <button 
             onClick={prevShader} 
             style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', zIndex: 10, background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          >
             ◀
          </button>
          
          <div style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.5)', borderRadius: '12px', width: '100%', overflow: 'hidden' }}>
            <BeforeAfterSlider 
              beforeImage={shaderPairs[currentShader].b} 
              afterImage={shaderPairs[currentShader].a} 
              alt={shaderPairs[currentShader].t} 
            />
          </div>
          
          <button 
             onClick={nextShader} 
             style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', zIndex: 10, background: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', width: '40px', height: '40px', borderRadius: '50%', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
          >
             ▶
          </button>
        </div>
      </div>

      {/* SECCIÓN GENERAL */}
      <div className="mc-panel" style={{ 
          padding: '2rem', 
          borderRadius: '16px', 
          background: 'linear-gradient(145deg, rgba(30, 20, 40, 0.4) 0%, rgba(10, 5, 20, 0.7) 100%)', 
          backdropFilter: 'blur(12px)', 
          border: '1px solid rgba(255,255,255,0.03)', 
          borderTop: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.5), inset 0 0 40px rgba(0,0,0,0.4)',
          position: 'relative'
        }}>
        <h2 className="mc-section-title" style={{ marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          📸 <span>Galería</span> General
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '20px', fontSize: '0.9rem' }}>
          Si querés subir tus propias capturas a esta galería, hablá con el Admin del servidor.
        </p>
        
        <div className="galeria-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <div 
              key={`gen-${num}`} 
              onClick={() => openLightbox(num)}
              className="galeria-thumb"
            >
              <img 
                src={`/gallery/general/general ${num}.png`} 
                alt={`Captura general ${num}`} 
                loading="lazy"
              />
              <div className="thumb-expand-icon">⛶</div>
            </div>
          ))}
        </div>
      </div>

      {/* LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div 
          onClick={closeLightbox}
          className="lightbox-overlay"
          style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.9)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', backdropFilter: 'blur(10px)' }}
        >
          <div className="lightbox-content" style={{ position: 'relative', width: '90%', maxWidth: '1200px', aspectRatio: '16/9' }} onClick={e => e.stopPropagation()}>
            <img 
              src={`/gallery/general/general ${currentLightbox}.png`} 
              alt="Lightbox" 
              style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
            />
            
            {/* Controles de la imagen */}
            <button 
              onClick={prevLightbox} 
              style={{ position: 'absolute', left: '-50px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', fontSize: '2rem', padding: '10px 20px', cursor: 'pointer', borderRadius: '8px' }}
            >◀</button>
            <button 
              onClick={nextLightbox} 
              style={{ position: 'absolute', right: '-50px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', fontSize: '2rem', padding: '10px 20px', cursor: 'pointer', borderRadius: '8px' }}
            >▶</button>
            <button 
              onClick={closeLightbox} 
              style={{ position: 'absolute', top: '-40px', right: 0, background: 'transparent', border: 'none', color: 'white', fontSize: '2rem', cursor: 'pointer' }}
            >✖</button>
            <div style={{ position: 'absolute', bottom: '-40px', left: '50%', transform: 'translateX(-50%)', color: 'white', fontSize: '1.2rem', letterSpacing: '2px' }}>
              {currentLightbox} / 9
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

// ═══════════════════════════════════════════════════
//  PREMIUM FX COMPONENTS
// ═══════════════════════════════════════════════════



// ═══════════════════════════════════════════════════
//  MAIN COMPONENT
// ═══════════════════════════════════════════════════

export const MinecraftHub = ({ onBack }) => {
  const [players, setPlayers]   = useState(null);
  const [activeTab, setActiveTab] = useState('mods');
  const [modal, setModal]       = useState(null);
  const [playerModal, setPlayerModal] = useState(null);
  const { showToast, toastMsg, copyToClipboard } = useCopyIp();

  useEffect(() => {
    const fetch$ = async () => {
      try {
        const res  = await fetch(`https://api.mcsrvstat.us/3/${SERVER_ADDRESS}`);
        const data = await res.json();
        if (data.online && data.players) setPlayers(data.players);
      } catch { /* silent */ }
    };
    fetch$();
    const iv = setInterval(fetch$, 60_000);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="mc-hub">
      <MouseParticleOverlay />
      {/* ── Dither Canvas BG ── */}
      <RainBg />

      {/* ── Top Bar ── */}
      <div className="mc-topbar">
        <button className="mc-back-btn" onClick={onBack}>← VOLVER</button>
        <span className="mc-topbar-brand">NODO PERSISTENTE</span>
        <span className="mc-topbar-tag">Fabric 26.4 · Vanilla+</span>
      </div>

      {/* ── Bento Grid ── */}
      <section className="mc-bento mc-boot-cascade" aria-label="Estado del servidor">

        {/* Hero — 3/4 wide */}
        <Card className="bento-hero">
          <BorderBeam duration={8} borderWidth={2} colorFrom="var(--accent-purple)" colorTo="var(--accent-aqua)" />
          <div className="hero-live-row">
            <div className="hero-live">
              <span className="hero-dot" aria-hidden="true" />
              <span>24/7 ONLINE</span>
            </div>
            <span className="hero-uptime-pill">MAPA PERMANENTE · {MAP_ACTIVE_DAYS} DÍAS · 0 RESETS</span>
          </div>
          <div className="hero-scanline" aria-hidden="true" />
          <div className="hero-body">
            <div className="hero-server-icon" aria-hidden="true">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <rect x="2" y="2" width="20" height="8" rx="2" />
                <rect x="2" y="14" width="20" height="8" rx="2" />
                <line x1="6" y1="6"  x2="6.01" y2="6"  strokeWidth="3" />
                <line x1="6" y1="18" x2="6.01" y2="18" strokeWidth="3" />
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h2 className="hero-name">
                <CyclicTitle text="NODO PERSISTENTE" />
              </h2>
              <p className="hero-sub">
                {players
                  ? `${players.online} / ${players.max} jugadores · Fabric 26.4 · Vanilla+`
                  : 'Infraestructura dedicada · Fabric 26.4 · Vanilla+'}
              </p>
              <code className="hero-address">{SERVER_ADDRESS}</code>
            </div>

            {players && players.list && players.list.length > 0 && (
              <div className="hero-players">
                {players.list.slice(0, 15).map((p, i) => {
                  const id = p.uuid || p.name || p;
                  const name = p.name || p;
                  const isAdmin = name === 'NaviFFx';
                  return (
                    <div key={id} className={`player-avatar-wrap ${isAdmin ? 'player-avatar-wrap--admin' : ''}`}
                      style={{ zIndex: 20 - i }} onClick={() => setPlayerModal({ id, name, isOnline: true })}>
                      <img
                        src={`https://minotar.net/helm/${name}/64.png`}
                        alt={name} title={name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = `https://mc-heads.net/avatar/${name}/64`;
                        }}
                        className={`player-avatar ${isAdmin ? 'player-avatar--admin' : ''}`}
                      />
                      {isAdmin && <div className="player-avatar-glow" />}
                    </div>
                  );
                })}
                {players.list.length > 15 && (
                  <div className="player-avatar-more">
                    +{players.list.length - 15}
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Stat — Version (col 4, row 1) */}
        <Card className="bento-stat bento-stat-version" onClick={() => setModal('version')} style={{ cursor: 'pointer' }}>
          <div className="stat-head-row">
            <div className="stat-icon" aria-hidden="true" style={{ color: 'var(--accent-purple)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              </svg>
            </div>
            <span className="version-new-pill">NEW · 26.4</span>
          </div>
          <span className="stat-label">Versión</span>
          <strong className="stat-value" style={{ color: 'var(--accent-purple)' }}>Fabric 26.4</strong>
          <span className="stat-cta">Ver changelog →</span>
        </Card>

        {/* IP Terminal — cols 1-2, row 2 */}
        <Card className="bento-ip" onClick={copyToClipboard} style={{ cursor: 'pointer' }}>
          <div className="ip-line">
            <span className="ip-dollar">$</span>
            <span className="ip-cmd">connect</span>
            <code className="ip-addr">{SERVER_ADDRESS}</code>
            <span className="ip-cursor txt-blink" aria-hidden="true">█</span>
          </div>
          <span className="ip-hint">_CLIC PARA COPIAR LA IP</span>
        </Card>

        {/* Stat — TPS (col 3, row 2) */}
        <Card className="bento-stat bento-stat-tps" onClick={() => setModal('rendimiento')} style={{ cursor: 'pointer' }}>
          <div className="stat-head-row">
            <div className="stat-icon" aria-hidden="true" style={{ color: 'var(--accent-green)' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <svg className="tps-ecg" viewBox="0 0 110 24" aria-hidden="true">
              <path
                className="tps-ecg-bg"
                d="M0 12 L22 12 L28 12 L33 4 L39 20 L45 9 L50 12 L75 12 L81 12 L86 4 L92 20 L98 9 L103 12 L110 12"
              />
              <path
                className="tps-ecg-pulse"
                d="M0 12 L22 12 L28 12 L33 4 L39 20 L45 9 L50 12 L75 12 L81 12 L86 4 L92 20 L98 9 L103 12 L110 12"
              />
            </svg>
          </div>
          <span className="stat-label">Rendimiento</span>
          <strong className="stat-value" style={{ color: 'var(--accent-green)' }}>20.0 TPS</strong>
          <span className="stat-cta">Toca para saber más →</span>
        </Card>

        {/* Stat — Aesthetics (col 4, row 2) */}
        <Card className="bento-stat" onClick={() => setModal('estetica')} style={{ cursor: 'pointer' }}>
          <div className="stat-icon" aria-hidden="true" style={{ color: 'var(--accent-purple)' }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </div>
          <span className="stat-label">Estética</span>
          <strong className="stat-value" style={{ color: 'var(--accent-purple)' }}>Vanilla+</strong>
          <span className="stat-cta">Toca para saber más →</span>
        </Card>

      </section>

      {/* ── Tab Nav ── */}
      <div className="mc-tab-nav-wrapper">
        <nav className="mc-tab-nav" aria-label="Secciones">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`mc-tab-btn ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
              aria-current={activeTab === t.id ? 'page' : undefined}
            >
              <span aria-hidden="true">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* ── Tab Content ── */}
      <section key={activeTab} className="mc-tab-panel mc-tab-enter">
        {activeTab === 'mods'      && <ModsTab />}
        {activeTab === 'sistemas'  && <SistemasTab onCopy={copyToClipboard} />}
        {activeTab === 'descargas' && <DescargasTab onCopy={copyToClipboard} />}
        {activeTab === 'satelite'  && <SateliteTab />}
        {activeTab === 'proyectos' && (
          <ProyectosTab 
            onCopy={copyToClipboard} 
            onOpenPlayerModal={(playerName) => setPlayerModal({ id: playerName, name: playerName, isOnline: false })} 
          />
        )}
        {activeTab === 'galeria'   && <GaleriaTab />}
        {activeTab === 'hitos'     && <HitosTab />}
      </section>

      {/* ── Info Modal ── */}
      {modal && MODALS_DATA[modal] && (
        <div
          className="mc-modal-overlay"
          onClick={() => setModal(null)}
          role="dialog"
          aria-modal="true"
          aria-label={MODALS_DATA[modal].title}
        >
          <div className="mc-modal" onClick={e => e.stopPropagation()}>
            <div className="mc-modal-head">
              <h3>{MODALS_DATA[modal].title}</h3>
              <button className="mc-modal-close" onClick={() => setModal(null)} aria-label="Cerrar">✕</button>
            </div>
            <p>{MODALS_DATA[modal].body}</p>
            {MODALS_DATA[modal].timeline && (
              <div className="mc-version-timeline">
                {MODALS_DATA[modal].timeline.map((entry) => (
                  <div key={entry.ver} className={`mc-tl-item ${entry.current ? 'is-current' : ''}`}>
                    <div className="mc-tl-dot" aria-hidden="true" />
                    <div className="mc-tl-content">
                      <div className="mc-tl-head">
                        <span className="mc-tl-ver">Fabric {entry.ver}</span>
                        <span className="mc-tl-tag">{entry.date}</span>
                      </div>
                      <ul className="mc-tl-list">
                        {entry.items.map((txt, idx) => (
                          <li key={idx}>{txt}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Player Stats Modal ── */}
      {playerModal && (
        <PlayerStatsModal 
          player={playerModal} 
          allProjects={PROJECTS_DATA}
          onClose={() => setPlayerModal(null)}
          onNavigateToSistemas={() => {
            setPlayerModal(null);
            setActiveTab('sistemas');
            setTimeout(() => {
              const el = document.getElementById('logros-card');
              const container = document.querySelector('.hub-container'); // scroll container
              if (el) {
                if (container) {
                  const topPos = el.offsetTop - 50;
                  container.scrollTo({ top: topPos, behavior: 'smooth' });
                } else {
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                el.classList.add('highlight-pulse');
                setTimeout(() => el.classList.remove('highlight-pulse'), 2000);
              }
            }, 300);
          }}
        />
      )}

      <Toast active={showToast} message={toastMsg || undefined} />
    </div>
  );
};
