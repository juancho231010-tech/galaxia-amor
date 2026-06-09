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
    // 1. Ocultar la tarjeta de bienvenida con una transición suave
    const tarjeta = document.getElementById("card-inicio");
    tarjeta.style.opacity = "0";
    setTimeout(() => tarjeta.style.display = "none", 1000);

    // 2. Mostrar el botón de control de música
    document.getElementById("music-control").classList.remove("oculto");

    // 3. Encender la música de Bruno Mars
    const musica = document.getElementById("musicaFondo");
    musica.play().catch(err => console.log("Interacción requerida: " + err));

    // 4. Crear el universo 3D
    inicializarEspacio3D();
}

function inicializarEspacio3D() {
    const contenedor = document.getElementById("canvas-container");
    
    // Crear escena, cámara y renderizador
    escena = new THREE.Scene();
    escena.fog = new THREE.FogExp2(0x05010c, 0.015);

    camara = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camara.position.z = 30;

    renderizador = new THREE.WebGLRenderer({ antialias: true });
    renderizador.setSize(window.innerWidth, window.innerHeight);
    renderizador.setPixelRatio(window.devicePixelRatio);
    contenedor.appendChild(renderizador.domElement);

    // Iluminación espacial
    const luzAmbiente = new THREE.AmbientLight(0xffffff, 0.8);
    escena.add(luzAmbiente);

    const luzPuntual = new THREE.PointLight(0xff69b4, 2, 100);
    luzPuntual.position.set(0, 0, 10);
    escena.add(luzPuntual);

    // Crear la estructura base del túnel de estrellas de fondo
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

    // Crear tus elementos personalizados: Textos, Estrellas y Corazones
    crearElementosGalacticos();

    // Iniciar bucle de animación
    animarGalaxia();

    // Adaptar si se gira o cambia el tamaño de pantalla
    window.addEventListener('resize', alCambiarTamañoPantalla);
}

function crearElementosGalacticos() {
    // A. AGREGAR FRASES ORBITANDO
    frases.forEach((frase, index) => {
        const lienzoTexto = document.createElement('canvas');
        const contexto = lienzoTexto.getContext('2d');
        lienzoTexto.width = 512;
        lienzoTexto.height = 128;
        
        contexto.fillStyle = 'rgba(0,0,0,0)';
        contexto.fillRect(0, 0, 512, 128);
        contexto.font = 'Bold 24px Arial';
        contexto.fillStyle = '#ffffff';
        contexto.textAlign = 'center';
        contexto.shadowColor = '#ff69b4';
        contexto.shadowBlur = 10;
        contexto.fillText(frase, 256, 64);

        const textura = new THREE.CanvasTexture(lienzoTexto);
        const materialTexto = new THREE.MeshBasicMaterial({ map: textura, transparent: true, side: THREE.DoubleSide });
        const geometriaTexto = new THREE.PlaneGeometry(10, 2.5);
        const mallaTexto = new THREE.Mesh(geometriaTexto, materialTexto);

        configurarOrbitaElemento(mallaTexto, index * (Math.PI * 2 / frases.length));
    });

    // B. AGREGAR ESTRELLAS Y CORAZONES FLOTANTES
    for (let i = 0; i < 60; i++) {
        // Alternamos entre estrellas (forma geométrica de rombo/tetraedro) y corazones (esferas de luz rosa)
        let geometriaElemento = i % 2 === 0 ? new THREE.OctahedronGeometry(0.4) : new THREE.SphereGeometry(0.3, 8, 8);
        let colorElemento = i % 2 === 0 ? 0xffffff : 0xff3366; // Estrellas blancas y corazones/luces rosas
        
        let materialElemento = new THREE.MeshBasicMaterial({ color: colorElemento, wireframe: i % 2 === 0 });
        let mallaElemento = new THREE.Mesh(geometriaElemento, materialElemento);

        configurarOrbitaElemento(mallaElemento, Math.random() * Math.PI * 2);
    }
}

function configurarOrbitaElemento(malla, anguloInicial) {
    // Distribución a lo largo del túnel z (-50 a 20)
    const radioOrbita = 7 + Math.random() * 5; 
    const posicionZ = -60 + Math.random() * 80;
    const velocidadRotacion = 0.005 + Math.random() * 0.01;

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

    // Hacer girar la estructura del túnel de fondo
    if (esqueletoTunel) esqueletoTunel.rotation.z += 0.001;

    // Animación de traslación 3D para cada elemento (Frases, estrellas y corazones)
    elementosOrbita.forEach(item => {
        item.angulo += item.velocidad; // Giro orbital alrededor del centro
        item.objeto.position.x = Math.cos(item.angulo) * item.radio;
        item.objeto.position.y = Math.sin(item.angulo) * item.radio;
        
        // Efecto viaje: mover hacia adelante en el eje Z
        item.objeto.position.z += 0.04;
        
        // Orientar los textos hacia la cámara para que siempre se puedan leer
        item.objeto.lookAt(camara.position);

        // Si el objeto rebasa la cámara, lo mandamos de nuevo al fondo del túnel
        if (item.objeto.position.z > 35) {
            item.objeto.position.z = -60;
        }
    });

    renderizador.render(escena, camara);
}

// Controlar el inicio y pausa de la canción de Bruno Mars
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
