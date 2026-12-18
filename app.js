gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, DrawSVGPlugin);

//intro
const introFrames = document.querySelector(".intro-frames");
const frameCount = 171;

for (let i = 1; i <= frameCount; i++) {
    const img = document.createElement("img");
    img.src = "img/intro/0" + i + ".png";
    img.className = "frame";
    introFrames.appendChild(img);
}

const frames = introFrames.querySelectorAll(".frame");
frames[0].classList.add("frame--active");

const frameAnim = {
    number: 1
};

function update() {
    const num = frameAnim.number;
    introFrames.querySelector(".frame--active").classList.remove("frame--active");
    frames[num - 1].classList.add("frame--active");
}
// fonction Création de la séquence (nom du plan, nom du dossier + nbr d'image)
function newSequence(plan, endroit, nombre) {
    const conteneur = document.querySelector(plan);
    const sequence = { number: 1, frames: [] };
    //boucle qui prend chaque image du dossier pour l'afficher
    for (let i = 1; i <= nombre; i++) {
        const img = document.createElement("img");
        img.src = endroit + "/0" + i + ".png";
        img.className = "frame";
        conteneur.appendChild(img);
        sequence.frames.push(img);
    }
    sequence.frames[0].classList.add("frame--active");
    // update que la frame inclu dans la séquence
    sequence.update = () => {
        conteneur.querySelector(".frame--active").classList.remove("frame--active");
        sequence.frames[sequence.number - 1].classList.add("frame--active");
    };

    return sequence;
}

//TL intro
const dialogue = gsap.utils.toArray(".dialogue .replique");
const monologue = gsap.utils.toArray(".monologue .replique");
const monologueFenetre = document.querySelector(".monologue");
const piste = document.querySelector(".monologue-piste");
const narText = document.querySelector(".narText");
const contexte = document.querySelector(".contexte");
const bulles = document.querySelectorAll(".intro-bulle");
const gpIntro = document.querySelector(".intro .gpacte1 .character-img");
const sachaIntro = document.querySelector(".intro .sachaacte1 .character-img");
const gpActe3 = document.querySelector(".acte3 .gpacte1 .character-img");
const sachaActe3 = document.querySelector(".acte3 .sachaacte1 .character-img");


gsap.set([".replique"], { y: 30 });
gsap.set(".intro-bulle", { xPercent: -50 });

// Scroll / seconde
const pxParEtape = 300;

const introTl = gsap.timeline({
    scrollTrigger: {
    trigger: ".intro",
    start: "top top",
    end: () => "+=" + introTl.duration() * pxParEtape,
    pin: true,
    scrub: 1,
    invalidateOnRefresh: true,
    onRefresh: update

    }
});

//voile + texte intro
introTl.to(".intro-voile", { opacity: 1, duration: 1 });
gsap.utils.toArray(".narText").forEach((texte) => {
    introTl.to(texte, { autoAlpha: 1, duration: 1 });
    introTl.to(texte, { autoAlpha: 0, duration: 1 }, "+=1.5");
});
introTl.to(".contexte", { autoAlpha: 1, y: 0, duration: 1 }, "+=2");
introTl.to(".contexte", { autoAlpha: 0, y: -30, duration: 1 }, "+=1");
introTl.to(".intro-voile", { opacity: 0.8, duration: 1 });


//Apparition dialogue papy
dialogue.forEach((replique) => {
    introTl.to(replique, { autoAlpha: 1, y: 0, duration: 1 });
    introTl.to(replique, { autoAlpha: 0, y: -30, duration: 1 }, "+=1.5");
});

introTl.to(".intro-stop", { autoAlpha: 1, duration: 0.5 });

introTl.addLabel("dezoom");

introTl.to(".intro-voile", { opacity: 0.4, duration: 1 }, "dezoom");

introTl.to(frameAnim, {
    number: frames.length,
    snap: "number",
    ease: "none",
    onUpdate: update,
    duration: monologue.length * 3
}, "dezoom");

monologue.forEach((replique, i) => {

    introTl.to(replique, { autoAlpha: 1, y: 0, duration: 0.8 }, "dezoom+=" + (i * 3));

    introTl.to(piste, {
        y: () => -Math.max(0, replique.offsetTop + replique.offsetHeight - monologueFenetre.clientHeight),
        duration: 0.8,
        ease: "none"
    }, "<");

    // réduction opacité anciens msg
    if (i > 0) {
        introTl.to(monologue[i - 1], { opacity: 0.5, duration: 0.8 }, "<");
    }
});

const tempsLimite = introTl.duration(); // monologue fini, bouton encore visible
let stopClique = false;



//bouton stop intro
document.querySelector(".intro-stop").addEventListener("click", () => {
    stopClique = true;
    const stopTl = gsap.timeline();

    stopTl.to(".intro-stop", { autoAlpha: 0, duration: 0.2 });
    stopTl.set(".intro-stop", { display: "none" }); //supprime le bouton une fois arrivé à la fin
    stopTl.fromTo(".intro .sachaacte1", { autoAlpha: 0, x: 800 }, { autoAlpha: 1, x: 0, duration: 0.3 });
    stopTl.add(animerBulle(bulles[0], sachaIntro));
    stopTl.to(bulles[0], { autoAlpha: 0, duration: 0.3 }, "+=0.6");
    stopTl.add(animerBulle(bulles[1], sachaIntro));
    // dézoom
    stopTl.to(window, {
        scrollTo: scrollReprise(),
        duration: 1.5,
        ease: "power2.inOut",
        onComplete: () => { introTerminee = true; }
    }, "+=0.6");
    stopTl.to([".intro-voile", ".monologue", bulles[1]], { autoAlpha: 0, duration: 1 }, "<");
    stopTl.fromTo(".intro .gpacte1", { autoAlpha: 0, y: 200 }, { autoAlpha: 1, y: 0, duration: 0.3 });
});

// bulle discussion mot à mot et apparition
document.querySelectorAll(".bulle p").forEach((p) => {
    const mots = p.textContent.trim().split(" ");
    p.innerHTML = mots.map((mot) => "<span class=\"mot\">" + mot + "</span>").join(" ");
});

// bulle discussion
function animerBulle(bulle, perso) {
    const tl = gsap.timeline();
    const mots = bulle.querySelectorAll(".mot");

    tl.fromTo(bulle, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.4 });
    tl.fromTo(mots, { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.08 });

    // le personnage bouge pendant que les mots apparaissent
    if (perso) {
        tl.fromTo(perso, { y: 0, rotation: 0 }, {
            y: -12,
            rotation: 1.5,
            duration: 0.16,
            ease: "sine.inOut",
            yoyo: true,
            repeat: Math.floor(mots.length / 4) * 2 + 1 
        }, "<");
    }

    return tl;
}

//blocage
const tempsReprise = introTl.duration();

//position du scroll
function scrollReprise() {
    return introTl.scrollTrigger.start + tempsLimite * pxParEtape;
}

let introTerminee = false;

window.addEventListener("scroll", () => {
    if (!stopClique && window.scrollY > scrollReprise()) {
        window.scrollTo(0, scrollReprise());
        return;
    }

    if (window.scrollY >= scrollReprise()) {
        introTerminee = true;
    }
    if (introTerminee && window.scrollY < scrollReprise()) {
        window.scrollTo(0, scrollReprise());
    }
});


// gestion hover 3d personnages
const characters = document.querySelectorAll('.character-wrapper');

characters.forEach((char) => {
  const img = char.querySelector('.character-img');

  char.addEventListener('mousemove', (e) => {
    const rect = char.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -15;
    const rotateY = ((x - centerX) / centerX) * 15;

    gsap.to(img, {
      rotationX: rotateX,
      rotationY: rotateY,
      scale: 1.05,
      duration: 0.2,
      ease: 'power2.out',
      transformPerspective: 1000
    });
  });

  char.addEventListener('mouseleave', () => {
    gsap.to(img, {
      rotationX: 0,
      rotationY: 0,
      scale: 1.05,
      duration: 0.7,
      ease: 'elastic.out(1, 0.5)'
    });
  });
});


// dialogues intro
const gp1 = document.querySelector(".gp1");
const gp2 = document.querySelector(".gp2");
const gp3 = document.querySelector(".gp3");

const sacha1 = document.querySelector(".sacha1");
introTl.add(animerBulle(gp1, gpIntro));
introTl.to(gp1, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
introTl.add(animerBulle(gp2, gpIntro));
introTl.to({}, { duration: 2 });
introTl.to(gp2, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
introTl.add(animerBulle(sacha1, sachaIntro));
introTl.to(sacha1, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
introTl.add(animerBulle(gp3, gpIntro));
introTl.to(gp3, { autoAlpha: 0, duration: 0.5 }, "+=1.5");


//informations sur la carte
const gp4= document.querySelector(".gp4");
const info = document.querySelector(".info");


gsap.set(".info", { y: 20 });


//slider escalier horizontaale
const panels = gsap.utils.toArray(".panel");

const tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".horizontal-wrapper",
        pin: true,
        scrub: 1,
        end: "+=4500"
    }
});


// info gauche 1par1
tl.to(".info-wrapper.left .info", { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.4 });
// grand père donne info
tl.add(animerBulle(gp4));
tl.to({}, { duration: 1.5 }); // temps de lecture

// info droite 1par1
tl.to(".info-wrapper.right .info", { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.4 });
tl.to(gp4, { autoAlpha: 0, duration: 0.5 }, "+=1");
//switch panel
tl.to(panels, {
    xPercent: -100 * (panels.length - 1),
    ease: "none",
    duration: 2
});
//délais de fin
tl.to({}, { duration: 0.5 });

const gp5 = document.querySelector(".gp5");
const sacha2 = document.querySelector(".sacha2");
const sacha3 = document.querySelector(".sacha3");
const sacha4 = document.querySelector(".sacha4");
const sacha5 = document.querySelector(".sacha5");
const sacha6 = document.querySelector(".sacha6");
const sacha7 = document.querySelector(".sacha7");
const gp6 = document.querySelector(".gp6");
const gp7 = document.querySelector(".gp7");
const gp8 = document.querySelector(".gp8");
const gp9 = document.querySelector(".gp9");
const gp10 = document.querySelector(".gp10");
const marchal = document.querySelector(".marchal");

const acte3Tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".acte3",
        start: "top top",
        end: () => "+=" + acte3Tl.duration() * pxParEtape,
        pin: true,
        scrub: 1,
        invalidateOnRefresh: true
    }
});
acte3Tl.fromTo(".acte3 .gpacte1", { autoAlpha: 0, y: 200 }, { autoAlpha: 1, y: 0, duration: 0.3 });
acte3Tl.fromTo(".acte3 .sachaacte1", { autoAlpha: 0, x: 800 }, { autoAlpha: 1, x: 0, duration: 0.3 });
acte3Tl.to(".plan-lac", { autoAlpha: 1, duration: 1 }, "-=1");
acte3Tl.add(animerBulle(gp5, gpActe3));
acte3Tl.to(gp5, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.add(animerBulle(sacha2, sachaActe3));
acte3Tl.to(sacha2, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.add(animerBulle(gp6, gpActe3));
acte3Tl.to(gp6, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.add(animerBulle(sacha3, sachaActe3));
acte3Tl.to(sacha3, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.add(animerBulle(gp7, gpActe3));
acte3Tl.to(gp7, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.add(animerBulle(gp8, gpActe3));
acte3Tl.to(gp8, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.add(animerBulle(sacha4, sachaActe3));
acte3Tl.to(sacha4, { autoAlpha: 0, duration: 0.5 }, "+=1.5");
acte3Tl.to([".acte3 .gpacte1", ".acte3 .sachaacte1"], { autoAlpha: 0, duration: 0.3 }, "+=2");
acte3Tl.to(".plan-lac", { autoAlpha: 0, duration: 0.3 }, "<");
