let escena, camara, renderizador;
let elementosOrbita = [];
let esqueletoTunel;
const frases = [
    "Eres la estrella que ilumina mi camino",
    "Tu sonrisa es mi droga favorita",
    "Tus ojos son mi melodia",
    "Te amo",
    "Te quiero",
    "Siempre te amaré",
    "Ti amo",
    "Te quiero musho"
];

function iniciarExperiencia() {
    const tarjeta = document.getElementById("card-inicio");
    tarjeta.style.opacity = "0";
    setTimeout(() => tarjeta.style.display = "none", 1000);

    document.getElementById("music-control").classList.remove("oculto");

    const musica = document.getElementById("musicaFondo");
    musica.play().catch(err => console.log("Interacción requerida: " + err));

    inicializarEspacio3D();
}

function inicializarEspacio3D() {
    const contenedor = document.getElementById("canvas-container");
    
    escena = new THREE.Scene();
    escena.fog = new THREE.FogExp2(0x05010c, 0.015);

    camara = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camara.position.z = 30;

    renderizador = new THREE.WebGLRenderer({ antialias: true });
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    contenedor.appendChild(renderizador.domElement);

    const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.8);
    escena.add(luzAmbiente);

    const luzPuntual = new THREE.PointLight(0xff69b4, 2, 100);
    luzPuntual.position.set(0, 0, 10);
    escena.add(luzPuntual);

    const geometriaTunel = new THREE.CylinderGeometry(20, 20, 200, 16, 16, true);
    const materialTunel = new THREE.MeshBasicMaterial({
        color: 0x3a125a,
        wireframe: true,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.15
    });
    esqueletoTunel = new THREE.Mesh(geometriaTunel, materialTunel);
    esqueletoTunel.rotation.x = Math.PI / 2;
    escena.add(esqueletoTunel);

    crearElementosGalacticos();
    animarGalaxia();

    window.addEventListener('resize', alCambiarTamañoPantalla);
}

function crearElementosGalacticos() {
    frases.forEach((frase, index) => {
        const lienzoTexto = document.createElement('canvas');
        const contexto = lienzoTexto.getContext('2d');
        lienzoTexto.width = 512;
        lienzoTexto.height = 128;
        
        contexto.clearRect(0, 0, 512, 128);
        contexto.font = 'Bold 28px Arial';
        contexto.fillStyle = '#ffffff';
        contexto.textAlign = 'center';
        contexto.textBaseline = 'middle';
        contexto.shadowColor = '#ff69b4';
        contexto.shadowBlur = 15;
        contexto.fillText(frase, 256, 64);

        const textura = new THREE.CanvasTexture(lienzoTexto);
        const materialTexto = new THREE.MeshBasicMaterial({ map: textura, transparent: true, side: THREE.DoubleSide });
        const geometriaTexto = new THREE.PlaneGeometry(12, 3);
        const mallaTexto = new THREE.Mesh(geometriaTexto, materialTexto);

        configurarOrbitaElemento(mallaTexto, index * (Math.PI * 2 / frases.length));
    });

    for (let i = 0; i < 60; i++) {
        let geometriaElemento = i % 2 === 0 ? new THREE.OctahedronGeometry(0.4) : new THREE.SphereGeometry(0.3, 8, 8);
        let colorElemento = i % 2 === 0 ? 0xffffff : 0xff3366; 
        
        let materialElemento = new THREE.MeshBasicMaterial({ color: colorElemento, wireframe: i % 2 === 0 });
        let mallaElemento = new THREE.Mesh(geometriaElemento, materialElemento);

        configurarOrbitaElemento(mallaElemento, Math.random() * Math.PI * 2);
    }
}

function configurarOrbitaElemento(malla, anguloInicial) {
    const radioOrbita = 6 + Math.random() * 6; 
    const posicionZ = -80 + Math.random() * 100;
    const velocidadRotacion = 0.003 + Math.random() * 0.007;

    malla.position.set(Math.cos(anguloInicial) * radioOrbita, Math.sin(anguloInicial) * radioOrbita, posicionZ);
    escena.add(malla);

    elementosOrbita.push({
        objeto: malla,
        radio: radioOrbita,
        angulo: anguloInicial,
        velocidad: velocidadRotacion,
        zInicial: posicionZ
    });
}

function animarGalaxia() {
    requestAnimationFrame(animarGalaxia);

    if (esqueletoTunel) esqueletoTunel.rotation.z += 0.0005;

    elementosOrbita.forEach(item => {
        item.angulo += item.velocidad; 
        item.objeto.position.x = Math.cos(item.angulo) * item.radio;
        item.objeto.position.y = Math.sin(item.angulo) * item.radio;
        
        item.objeto.position.z += 0.05;
        
        item.objeto.lookAt(camara.position);

        if (item.objeto.position.z > 32) {
            item.objeto.position.z = -80;
        }
    });

    renderizador.render(escena, camara);
}

function toggleMusica() {
    const musica = document.getElementById("musicaFondo");
    const icono = document.getElementById("music-icon");
    const texto = document.getElementById("music-text");

    if (musica.paused) {
        musica.play();
        icono.innerText = "⏸️";
        texto.innerText = "Pausar";
    } else {
        musica.pause();
        icono.innerText = "▶️";
        texto.innerText = "Reanudar";
    }
}

function alCambiarTamañoPantalla() {
    camara.aspect = window.innerWidth / window.innerHeight;
    camara.updateProjectionMatrix();
    renderizador.setSize(window.innerWidth, window.innerHeight);
}
