<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { buildPieces } from '../explodedCube';

/**
 * Cubo 3D que se arma, "explota" a los 1.5 s y suelta partículas y un destello.
 * Con "reducir movimiento" activado en el sistema se queda quieto y armado.
 */
const PARTICLES = 60;
const PARTICLE_COLORS = ['#ff4136', '#0074d9', '#2ecc40', '#ffdc00', '#ff851b', '#ffffff'];

const pieces = buildPieces();
const exploded = ref(false);
const fx = ref(null); // capa donde se dibujan partículas y destello
let timer = null;

const pieceStyle = (p) => ({
  '--home': `translate3d(calc(var(--piece) * ${p.x}), calc(var(--piece) * ${p.y}), calc(var(--piece) * ${p.z}))`,
  '--away': `translate3d(${p.away.tx}px, ${p.away.ty}px, ${p.away.tz}px) rotateX(${p.away.rx}deg) rotateY(${p.away.ry}deg) rotateZ(${p.away.rz}deg) scale(${p.away.scale})`,
});

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Los elementos se crean con JS, así que llevan sus estilos en línea
// (los estilos "scoped" de Vue no les aplican).
function burst() {
  const layer = fx.value;
  if (!layer) return;

  for (let i = 0; i < PARTICLES; i++) {
    const size = 4 + Math.random() * 8;
    const color = pick(PARTICLE_COLORS);
    const particle = document.createElement('span');
    Object.assign(particle.style, {
      position: 'absolute',
      left: '50%',
      top: '50%',
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      background: color,
      boxShadow: `0 0 10px ${color}`,
      pointerEvents: 'none',
    });
    const angle = Math.random() * Math.PI * 2;
    const velocity = 1 + Math.random() * 3;
    const animation = particle.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(angle) * velocity * 100}px), calc(-50% + ${Math.sin(angle) * velocity * 100}px)) scale(0.2)`,
          opacity: 0,
        },
      ],
      {
        duration: 800 + Math.random() * 1000,
        easing: 'cubic-bezier(0.215, 0.61, 0.355, 1)',
        fill: 'forwards',
      },
    );
    animation.onfinish = () => particle.remove();
    layer.appendChild(particle);
  }

  const flash = document.createElement('span');
  Object.assign(flash.style, {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(255, 215, 0, 0.8) 0%, rgba(255, 65, 54, 0) 70%)',
    filter: 'blur(10px)',
    pointerEvents: 'none',
  });
  const flashAnimation = flash.animate(
    [
      { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
      { transform: 'translate(-50%, -50%) scale(3)', opacity: 0 },
    ],
    { duration: 1000, easing: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)', fill: 'forwards' },
  );
  flashAnimation.onfinish = () => flash.remove();
  layer.appendChild(flash);
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  timer = setTimeout(() => {
    exploded.value = true;
    burst();
  }, 1500);
});

onBeforeUnmount(() => {
  clearTimeout(timer);
  fx.value?.replaceChildren();
});
</script>

<template>
  <div class="cube-container" role="img" aria-label="Cubo de Rubik desarmado">
    <div class="exploded-cube" :class="{ 'exploded-cube--out': exploded }" aria-hidden="true">
      <div v-for="piece in pieces" :key="piece.id" class="piece" :style="pieceStyle(piece)">
        <div class="piece__inner">
          <div
            v-for="face in piece.faces"
            :key="face.name"
            class="face"
            :class="`face--${face.name}`"
          >
            <span v-for="n in 9" :key="n" class="sticker" :class="`sticker--${face.color}`" />
          </div>
        </div>
      </div>
    </div>
    <div ref="fx" class="fx" aria-hidden="true" />
  </div>
</template>

<style scoped>
.cube-container {
  --piece: 60px;
  position: relative;
  width: calc(var(--piece) * 3);
  height: calc(var(--piece) * 3);
  margin: 0 auto 2.5rem;
  perspective: 1000px;
}
.exploded-cube {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  animation: explode-cube 2s ease-out forwards;
}
@keyframes explode-cube {
  0% {
    transform: rotateX(-25deg) rotateY(-25deg);
  }
  70% {
    transform: rotateX(15deg) rotateY(45deg) scale(1.1);
  }
  100% {
    transform: rotateX(45deg) rotateY(75deg) scale(0.8);
  }
}

.piece {
  position: absolute;
  width: var(--piece);
  height: var(--piece);
  transform: var(--home);
  transform-style: preserve-3d;
  transform-origin: center;
  transition: transform 1.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.exploded-cube--out .piece {
  transform: var(--away);
}
.piece__inner {
  position: absolute;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  animation: float-piece 3s infinite ease-in-out;
}
@keyframes float-piece {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-15px) rotate(5deg);
  }
}

.face {
  position: absolute;
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 2px;
  padding: 2px;
  border-radius: 5px;
  transform-style: preserve-3d;
}
.face--front {
  transform: translateZ(calc(var(--piece) / 2));
}
.face--back {
  transform: rotateY(180deg) translateZ(calc(var(--piece) / 2));
}
.face--top {
  transform: rotateX(90deg) translateZ(calc(var(--piece) / 2));
}
.face--bottom {
  transform: rotateX(-90deg) translateZ(calc(var(--piece) / 2));
}
.face--left {
  transform: rotateY(-90deg) translateZ(calc(var(--piece) / 2));
}
.face--right {
  transform: rotateY(90deg) translateZ(calc(var(--piece) / 2));
}

.sticker {
  border-radius: 2px;
}
.sticker--red {
  background: #ff4136;
}
.sticker--blue {
  background: #0074d9;
}
.sticker--green {
  background: #2ecc40;
}
.sticker--white {
  background: #fff;
}
.sticker--yellow {
  background: #ffdc00;
}
.sticker--orange {
  background: #ff851b;
}

.fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

@media (max-width: 768px) {
  .cube-container {
    --piece: 46.66px;
  }
}
@media (max-width: 480px) {
  .cube-container {
    --piece: 33.33px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .exploded-cube {
    animation: none;
    transform: rotateX(-25deg) rotateY(-25deg);
  }
  .piece {
    transition: none;
  }
  .piece__inner {
    animation: none;
  }
}
</style>
