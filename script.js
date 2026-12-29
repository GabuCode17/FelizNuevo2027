const sonidoExplosion = new Audio(
    "https://sfxmint.com/dl/fireworks-09.mp3"
);

sonidoExplosion.volume = 0.25;

let ultimoSonido = 0;

function reproducirExplosion() {
    const ahora = Date.now();

    if (ahora - ultimoSonido < 700) return;

    ultimoSonido = ahora;

    const sonido = sonidoExplosion.cloneNode();
    sonido.volume = 0.25;
    sonido.play().catch(() => {});
}

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let ancho = window.innerWidth;
let alto = window.innerHeight;
let dpr = Math.max(2, window.devicePixelRatio || 1);

function ajustarCanvas() {
    ancho = window.innerWidth;
    alto = window.innerHeight;

    canvas.width = ancho * dpr;
    canvas.height = alto * dpr;

    canvas.style.width = ancho + "px";
    canvas.style.height = alto + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

ajustarCanvas();

let estrellas = [];
let cohetes = [];
let particulas = [];
let letrasFormadas = [];

const secuencia = [
    { letra: "F", linea: 0 },
    { letra: "E", linea: 0 },
    { letra: "L", linea: 0 },
    { letra: "I", linea: 0 },
    { letra: "Z", linea: 0 },

    { letra: "A", linea: 1 },
    { letra: "Ñ", linea: 1 },
    { letra: "O", linea: 1 },
    { letra: " ", linea: 1 },
    { letra: "N", linea: 1 },
    { letra: "U", linea: 1 },
    { letra: "E", linea: 1 },
    { letra: "V", linea: 1 },
    { letra: "O", linea: 1 }
];

let indiceLetra = 0;

const fuente = "Allura";
const colorDorado = "#ffd76a";

// ESTRELLAS

function crearEstrellas() {
    estrellas = [];

    for (let i = 0; i < 120; i++) {
        estrellas.push({
            x: Math.random() * ancho,
            y: Math.random() * alto,
            radio: Math.random() * 2,
            brillo: Math.random()
        });
    }
}

crearEstrellas();

// POSICIÓN RESPONSIVA DE CADA LETRA

function obtenerPosicion(indice) {
    const elemento = secuencia[indice];

    const letrasLinea = secuencia.filter(
        item => item.linea === elemento.linea
    );

    const margen = ancho * 0.05;
    const anchoDisponible = ancho - margen * 2;

    let tamaño = Math.min(115, ancho * 0.19);
    let espacio = tamaño * 0.087;

    ctx.font = `${tamaño}px "${fuente}"`;

    let posiciones = letrasLinea.map(item =>
        ctx.measureText(item.letra).width
    );

    let anchoTotal = posiciones.reduce(
        (total, medida) => total + medida,
        0
    ) + espacio * (letrasLinea.length - 1);

    if (anchoTotal > anchoDisponible) {
        tamaño *= anchoDisponible / anchoTotal;
        espacio = tamaño * 0.087;

        ctx.font = `${tamaño}px "${fuente}"`;

        posiciones = letrasLinea.map(item =>
            ctx.measureText(item.letra).width
        );

        anchoTotal = posiciones.reduce(
            (total, medida) => total + medida,
            0
        ) + espacio * (letrasLinea.length - 1);
    }

    let inicio = (ancho - anchoTotal) / 2;

    const posicionEnLinea = letrasLinea.indexOf(elemento);

    for (let i = 0; i < posicionEnLinea; i++) {
        inicio += posiciones[i] + espacio;
    }

    const posicionLinea = elemento.linea === 0
        ? alto * 0.28
        : alto * 0.50;

    return {
        x: inicio + posiciones[posicionEnLinea] / 2,
        y: posicionLinea,
        tamaño
    };
}

// PUNTOS DE CADA LETRA

function obtenerPuntos(letra, centroX, centroY, tamaño) {
    const lienzo = document.createElement("canvas");
    const contexto = lienzo.getContext("2d");

    const escala = 2;

    lienzo.width = 300 * escala;
    lienzo.height = 220 * escala;

    contexto.scale(escala, escala);

    contexto.fillStyle = "#ffffff";
    contexto.font = `${tamaño}px "${fuente}"`;
    contexto.textAlign = "center";
    contexto.textBaseline = "middle";

    contexto.fillText(letra, 150, 110);

    const datos = contexto.getImageData(
        0,
        0,
        lienzo.width,
        lienzo.height
    ).data;

    const puntos = [];

    for (let y = 0; y < lienzo.height; y += 5) {
        for (let x = 0; x < lienzo.width; x += 5) {
            const posicion = (y * lienzo.width + x) * 4;

            if (datos[posicion + 3] > 100) {
                puntos.push({
                    x: centroX + (x / escala - 150),
                    y: centroY + (y / escala - 110)
                });
            }
        }
    }

    return puntos;
}

// CLASE COHETE

class Cohete {
    constructor(especial = false, letra = "", posicion = null) {
        this.x = especial ? posicion.x : Math.random() * ancho;
        this.y = alto;

        this.destino = especial
            ? posicion.y
            : Math.random() * (alto * 0.45) + 100;

        this.velocidad = 9;

        this.color = especial
            ? colorDorado
            : `hsl(${Math.random() * 360}, 100%, 65%)`;

        this.especial = especial;
        this.letra = letra;
        this.posicion = posicion;
    }

    actualizar() {
        this.y -= this.velocidad;

        particulas.push({
            x: this.x,
            y: this.y,
            vx: (Math.random() - 0.5) * 2,
            vy: Math.random() * 2,
            vida: 20,
            color: this.color,
            radio: 2,
            especial: false
        });

        if (this.y <= this.destino) {
            if (this.especial) {
                this.explotarLetra();
            } else {
                this.explotar();
            }

            return false;
        }

        return true;
    }

    dibujar() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, 4, 0, Math.PI * 2);

        ctx.fillStyle = this.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;

        ctx.fill();
        ctx.shadowBlur = 0;
    }

    explotar() {
        reproducirExplosion();

        for (let i = 0; i < 100; i++) {
            const angulo = Math.random() * Math.PI * 2;
            const velocidad = Math.random() * 5 + 2;

            particulas.push({
                x: this.x,
                y: this.y,
                vx: Math.cos(angulo) * velocidad,
                vy: Math.sin(angulo) * velocidad,
                vida: 80,
                color: this.color,
                radio: 2,
                especial: false
            });
        }
    }

    explotarLetra() {
        reproducirExplosion();

        const puntos = obtenerPuntos(
            this.letra,
            this.posicion.x,
            this.posicion.y,
            this.posicion.tamaño
        );

        puntos.forEach(punto => {
            particulas.push({
                x: this.x,
                y: this.y,
                vx: 0,
                vy: 0,
                destinoX: punto.x,
                destinoY: punto.y,
                vida: 300,
                color: colorDorado,
                radio: 1.5,
                especial: true
            });
        });

        letrasFormadas.push({
            indice: indiceLetra - 1,
            letra: this.letra,
            x: this.posicion.x,
            y: this.posicion.y,
            tamaño: this.posicion.tamaño
        });

        setTimeout(siguienteLetra, 50);
    }
}

// SIGUIENTE LETRA

function siguienteLetra() {
    if (indiceLetra >= secuencia.length) {
        document.getElementById("interaccion").classList.add("visible");
        return;
    }

    const elemento = secuencia[indiceLetra];

    if (elemento.letra === " ") {
        indiceLetra++;
        setTimeout(siguienteLetra, 300);
        return;
    }

    const posicion = obtenerPosicion(indiceLetra);

    cohetes.push(new Cohete(true, elemento.letra, posicion));
    indiceLetra++;
}

// DIBUJAR ESTRELLAS

function dibujarEstrellas() {
    estrellas.forEach(estrella => {
        ctx.beginPath();
        ctx.arc(estrella.x, estrella.y, estrella.radio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${estrella.brillo})`;
        ctx.fill();

        estrella.brillo += (Math.random() - 0.5) * 0.05;
        estrella.brillo = Math.max(0.2, Math.min(1, estrella.brillo));
    });
}

// DIBUJAR LETRAS DEFINITIVAS

function dibujarLetrasFormadas() {
    ctx.save();

    letrasFormadas.forEach(item => {
        ctx.font = `${item.tamaño}px "${fuente}"`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const gradiente = ctx.createLinearGradient(
            item.x,
            item.y - 50,
            item.x,
            item.y + 50
        );

        gradiente.addColorStop(0, "#fff9d6");
        gradiente.addColorStop(0.5, "#ffd76a");
        gradiente.addColorStop(1, "#c58a24");

        ctx.fillStyle = gradiente;
        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ffd700";

        ctx.fillText(item.letra, item.x, item.y);
    });

    ctx.restore();
}

// ANIMACIÓN PRINCIPAL

function animar() {
    ctx.fillStyle = "rgba(5, 5, 16, 0.2)";
    ctx.fillRect(0, 0, ancho, alto);

    dibujarEstrellas();

    cohetes = cohetes.filter(cohete => {
        const vivo = cohete.actualizar();
        cohete.dibujar();
        return vivo;
    });

    particulas = particulas.filter(p => {
        if (p.especial) {
            p.x += (p.destinoX - p.x) * 0.12;
            p.y += (p.destinoY - p.y) * 0.12;
            p.vida--;
        } else {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.04;
            p.vida--;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.vida / (p.especial ? 300 : 80));
        ctx.shadowBlur = p.especial ? 8 : 12;
        ctx.shadowColor = p.color;
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;

        return p.vida > 0;
    });

    dibujarLetrasFormadas();

    requestAnimationFrame(animar);
}

// FUEGOS ARTIFICIALES ALEATORIOS

let intervaloFondo = null;

function iniciarCohetesFondo() {
    if (intervaloFondo) return;

    intervaloFondo = setInterval(() => {
        if (document.hidden) return;

        const fondoActivos = cohetes.filter(c => !c.especial).length;

        if (fondoActivos < 6) {
            cohetes.push(new Cohete());
        }
    }, 1500);
}

function detenerCohetesFondo() {
    clearInterval(intervaloFondo);
    intervaloFondo = null;
    cohetes = cohetes.filter(c => c.especial);
}

// CONTROL DE VISIBILIDAD

document.addEventListener("visibilitychange", () => {
    if (!iniciado) return;

    if (document.hidden) {
        detenerCohetesFondo();
    } else {
        iniciarCohetesFondo();
    }
});

// INICIAR EXPERIENCIA

let iniciado = false;

function iniciar() {
    if (iniciado) return;

    iniciado = true;

    setTimeout(siguienteLetra, 2000);
}

// ELEMENTOS DE INICIO

const btnIniciar = document.getElementById("btnIniciar");
const musica = document.getElementById("musica");

Promise.race([
    document.fonts.load(`115px "${fuente}"`),
    new Promise(resolve => setTimeout(resolve, 2500))
]).then(() => {
    btnIniciar.disabled = false;
    btnIniciar.textContent = "INICIAR EXPERIENCIA";
});

btnIniciar.addEventListener("click", () => {
    if (iniciado) return;

    reproducirExplosion();

    musica.play().catch(() => {
        console.log("No se pudo reproducir la música.");
    });

    btnIniciar.style.display = "none";

    iniciar();
    iniciarCohetesFondo();
});

// CAMBIO DE TAMAÑO DE VENTANA

window.addEventListener("resize", () => {
    ajustarCanvas();
    crearEstrellas();

    letrasFormadas.forEach(item => {
        if (typeof item.indice === "number") {
            const nuevaPos = obtenerPosicion(item.indice);
            item.x = nuevaPos.x;
            item.y = nuevaPos.y;
            item.tamaño = nuevaPos.tamaño;
        }
    });
});

// INTERACCIÓN CON EL MENSAJE

const btnMensaje = document.getElementById("btnMensaje");
const mensajeOverlay = document.getElementById("mensajeOverlay");
const cerrarMensaje = document.getElementById("cerrarMensaje");

btnMensaje.addEventListener("click", () => {
    mensajeOverlay.classList.add("activo");
});

cerrarMensaje.addEventListener("click", () => {
    mensajeOverlay.classList.remove("activo");
});

// ANIMACIÓN DE ESTRELLAS DESDE EL PRINCIPIO

animar();