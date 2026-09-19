/* =========================================================
   LIQUID — script.js (refonte)
   Mêmes fonctionnalités qu'avant : intro, menu mobile, langue
   ENG/ESP, thème clair/sombre, convertisseur de pas, carte,
   Fitness Park, vote. Nouveautés : rail des saveurs, état
   « pas » unique partagé entre l'app et l'onglet Fitness.
   ========================================================= */
(() => {
    'use strict';

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const html = document.documentElement;

    const store = {
        get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* no-op */ } }
    };

    /* ---------------------------------------------------
       Traductions ENG / ESP
    --------------------------------------------------- */
    const T = {
        en: {
            'nav.flavors': 'Flavors',
            'nav.stations': '24/7 stations',
            'nav.app': 'Mobile app',
            'nav.fitness': 'Fitness',
            'nav.impact': 'Our impact',
            'nav.cta': 'Find a station',

            'hero.subtitle': 'Pure, electrolyte-rich water served in zero-plastic eco-cartons via smart 24/7 connected vending hubs.',
            'hero.cta1': 'Explore flavors',
            'hero.cta2': 'Get the app',
            'hero.social': 'Trusted by 12,000+ hydrated Madrileños',
            'hero.stat1': 'Added sugar',
            'hero.stat2': 'Electrolytes',
            'hero.stat3': 'Recyclable',

            'flavors.title': 'Five flavors. Zero added sugar.',
            'flavors.subtitle': 'Enriched with sodium, potassium and magnesium. Natural fruit extracts, no added sugar.',
            'flavor.wk': 'Sweet watermelon, tangy kiwi. Made for hot days and long walks.',
            'flavor.pe': 'Soft white peach lifted by delicate elderflower. Light, floral, easy to finish.',
            'flavor.sr': 'Ripe strawberry with a tart rhubarb edge. A classic summer pairing.',
            'flavor.ac': 'Crisp green apple, cool cucumber. Clean and lightly sharp.',
            'flavor.pw': 'Pure, electrolyte-rich water. No flavor, no sugar, nothing in the way.',

            'formula.title': 'Bio-formula',
            'formula.note': 'Pure Water, per 350 ml carton.',
            'formula.plant': '100% plant-based package. 0 sugar.',
            'formula.na': 'Sodium (Na+)',
            'formula.k': 'Potassium (K+)',
            'formula.mg': 'Magnesium (Mg2+)',

            'vending.title': 'Available 24/7 across Madrid.',
            'vending.subtitle': 'A clean urban grid, rectilinear axes, and clearly identified connected hubs to find your electrolyte dose at a glance.',
            'vending.stat1label': 'Active network',
            'vending.stat1value': '45 connected hubs',
            'vending.stat2label': 'Availability',
            'vending.stat2value': '24/7 access',
            'map.hq': 'HQ — Madrid',
            'map.live': 'Live',
            'map.hint': 'Use + / − or Ctrl + scroll to zoom. Drag to pan.',

            'app.greeting': 'Hello Sean!',
            'app.sync': 'Live sync active',
            'app.goal': 'Daily step goal',
            'app.of': '/ 25,000 steps',
            'app.hydration': 'Hydration points',
            'app.claim': 'Claim',
            'app.title': 'Turn every step into free hydration.',
            'app.subtitle': 'Sync with Apple Health or Google Fit. Convert your everyday movement into free electrolyte drinks at any 24/7 smart station.',
            'app.sliderlabel': 'Live step converter',
            'app.min': '1,000 steps',
            'app.max': '25,000 steps',
            'app.stepsval': '{n} steps',
            'app.rewards': '{n} liters unlocked for community',

            'fitness.title': 'Your steps fuel your workout.',
            'fitness.subtitle': 'In partnership with Fitness Park, redeem your daily steps for a gym subscription discount or free LIQUID cartons at any Fitness Park club.',
            'fitness.stepslabel': 'Your steps today',
            'fitness.rate': '10 steps walked = 1 hydration point',
            'fitness.heattoggle': 'Heatwave mode',
            'fitness.heatbanner': "It's scorching hot — a carton now costs fewer points so you can stay hydrated.",
            'fitness.opt1title': 'Fitness Park membership',
            'fitness.opt1desc': 'Trade your accumulated steps for a discount on your Fitness Park subscription — the more you walk, the more you save.',
            'fitness.opt1cta': 'Redeem membership discount',
            'fitness.opt2title': 'LIQUID carton at the club',
            'fitness.opt2desc': 'Grab a chilled LIQUID carton straight from the Fitness Park vending machine, paid for with your hydration points.',
            'fitness.opt2price': 'Carton cost',
            'fitness.opt2cta': 'Get a carton',
            'fitness.fb.tier': '{steps} steps unlocked a {pct}% discount on your Fitness Park subscription!',
            'fitness.fb.tierMissing': 'Keep walking — {n} more steps to unlock your first {pct}% discount.',
            'fitness.fb.canOk': 'Carton unlocked for {cost} pts! Scan the app at any Fitness Park machine to grab it.',
            'fitness.fb.canMissing': 'Keep walking — {n} more points (about {steps} steps) to afford a carton.',
            'unit.steps': 'steps',
            'unit.pts': 'pts',
            'unit.ptsval': '{n} pts',

            'impact.title': 'Every sip gives back.',
            'impact.subtitle': 'We pledge 20% of profits toward building clean water wells in communities worldwide.',
            'impact.stat1': 'Liters distributed',
            'impact.stat2': 'Lives impacted',
            'impact.stat3': 'Clean wells built',

            'vote.title': 'Vote for the next flavor.',
            'vote.subtitle': 'Pick your favorite. One vote per person — the winning flavor joins the LIQUID lineup.',
            'vote.f1': 'Mango Rush',
            'vote.f1desc': 'Tropical mango electrolyte blend.',
            'vote.f2': 'Coco Chill',
            'vote.f2desc': 'Smooth coconut water fusion.',
            'vote.f3': 'Mint Frost',
            'vote.f3desc': 'Cool mint with a citrus edge.',
            'vote.thanks': 'Thanks for voting.',

            'footer.copyright': '© 2026 LIQUID Beverages Corp. All rights reserved.'
        },
        es: {
            'nav.flavors': 'Sabores',
            'nav.stations': 'Estaciones 24/7',
            'nav.app': 'App móvil',
            'nav.fitness': 'Fitness',
            'nav.impact': 'Nuestro impacto',
            'nav.cta': 'Buscar estación',

            'hero.subtitle': 'Agua pura, rica en electrolitos, servida en envases eco sin plástico a través de estaciones inteligentes conectadas 24/7.',
            'hero.cta1': 'Ver sabores',
            'hero.cta2': 'Descargar la app',
            'hero.social': 'Con la confianza de más de 12.000 madrileños hidratados',
            'hero.stat1': 'Azúcar añadida',
            'hero.stat2': 'Electrolitos',
            'hero.stat3': 'Reciclable',

            'flavors.title': 'Cinco sabores. Cero azúcares añadidos.',
            'flavors.subtitle': 'Enriquecida con sodio, potasio y magnesio. Extractos naturales de fruta, sin azúcares añadidos.',
            'flavor.wk': 'Sandía dulce, kiwi ácido. Pensada para días de calor y largas caminatas.',
            'flavor.pe': 'Melocotón blanco suave con un toque delicado de flor de saúco. Ligera, floral, fácil de terminar.',
            'flavor.sr': 'Fresa madura con un punto ácido de ruibarbo. Un clásico del verano.',
            'flavor.ac': 'Manzana verde crujiente y pepino fresco. Limpia y ligeramente vivaz.',
            'flavor.pw': 'Agua pura, rica en electrolitos. Sin sabor, sin azúcar, sin nada de por medio.',

            'formula.title': 'Bio-fórmula',
            'formula.note': 'Pure Water, por envase de 350 ml.',
            'formula.plant': 'Envase 100% vegetal. 0 azúcar.',
            'formula.na': 'Sodio (Na+)',
            'formula.k': 'Potasio (K+)',
            'formula.mg': 'Magnesio (Mg2+)',

            'vending.title': 'Disponible 24/7 en todo Madrid.',
            'vending.subtitle': 'Una red urbana clara, ejes rectilíneos y estaciones conectadas fácilmente identificables para encontrar tu dosis de electrolitos de un vistazo.',
            'vending.stat1label': 'Red activa',
            'vending.stat1value': '45 estaciones conectadas',
            'vending.stat2label': 'Disponibilidad',
            'vending.stat2value': 'Acceso 24/7',
            'map.hq': 'Sede — Madrid',
            'map.live': 'En vivo',
            'map.hint': 'Usa + / − o Ctrl + rueda para hacer zoom. Arrastra para mover el mapa.',

            'app.greeting': '¡Hola Sean!',
            'app.sync': 'Sincronización activa',
            'app.goal': 'Objetivo diario de pasos',
            'app.of': '/ 25.000 pasos',
            'app.hydration': 'Puntos de hidratación',
            'app.claim': 'Canjear',
            'app.title': 'Convierte cada paso en hidratación gratis.',
            'app.subtitle': 'Sincroniza con Apple Health o Google Fit. Convierte tu movimiento diario en bebidas electrolíticas gratis en cualquier estación inteligente 24/7.',
            'app.sliderlabel': 'Conversor de pasos en vivo',
            'app.min': '1.000 pasos',
            'app.max': '25.000 pasos',
            'app.stepsval': '{n} pasos',
            'app.rewards': '{n} litros desbloqueados para la comunidad',

            'fitness.title': 'Tus pasos impulsan tu entrenamiento.',
            'fitness.subtitle': 'En colaboración con Fitness Park, canjea tus pasos diarios por un descuento en tu suscripción o por envases LIQUID gratis en cualquier club Fitness Park.',
            'fitness.stepslabel': 'Tus pasos de hoy',
            'fitness.rate': '10 pasos caminados = 1 punto de hidratación',
            'fitness.heattoggle': 'Modo ola de calor',
            'fitness.heatbanner': 'Hace un calor tremendo: el envase cuesta menos puntos para que te mantengas hidratado.',
            'fitness.opt1title': 'Suscripción Fitness Park',
            'fitness.opt1desc': 'Canjea tus pasos acumulados por un descuento en tu suscripción a Fitness Park: cuanto más caminas, más ahorras.',
            'fitness.opt1cta': 'Canjear descuento de suscripción',
            'fitness.opt2title': 'Envase LIQUID en el club',
            'fitness.opt2desc': 'Consigue un envase LIQUID bien frío directamente en la máquina de Fitness Park, pagado con tus puntos de hidratación.',
            'fitness.opt2price': 'Coste del envase',
            'fitness.opt2cta': 'Conseguir un envase',
            'fitness.fb.tier': '¡{steps} pasos han desbloqueado un {pct}% de descuento en tu suscripción a Fitness Park!',
            'fitness.fb.tierMissing': 'Sigue caminando: te faltan {n} pasos para desbloquear tu primer {pct}% de descuento.',
            'fitness.fb.canOk': '¡Envase desbloqueado por {cost} pts! Escanea la app en cualquier máquina de Fitness Park para recogerlo.',
            'fitness.fb.canMissing': 'Sigue caminando: te faltan {n} puntos (unos {steps} pasos) para conseguir un envase.',
            'unit.steps': 'pasos',
            'unit.pts': 'pts',
            'unit.ptsval': '{n} pts',

            'impact.title': 'Cada sorbo devuelve algo.',
            'impact.subtitle': 'Destinamos el 20% de los beneficios a construir pozos de agua potable en comunidades de todo el mundo.',
            'impact.stat1': 'Litros distribuidos',
            'impact.stat2': 'Vidas impactadas',
            'impact.stat3': 'Pozos construidos',

            'vote.title': 'Vota por el próximo sabor.',
            'vote.subtitle': 'Elige tu favorito. Un voto por persona: el sabor ganador se unirá a la gama LIQUID.',
            'vote.f1': 'Mango Rush',
            'vote.f1desc': 'Mezcla electrolítica tropical de mango.',
            'vote.f2': 'Coco Chill',
            'vote.f2desc': 'Fusión suave de agua de coco.',
            'vote.f3': 'Mint Frost',
            'vote.f3desc': 'Menta fresca con un toque cítrico.',
            'vote.thanks': 'Gracias por votar.',

            'footer.copyright': '© 2026 LIQUID Beverages Corp. Todos los derechos reservados.'
        }
    };

    let lang = html.getAttribute('data-lang') === 'es' ? 'es' : 'en';

    const t = (key, vars) => {
        let str = (T[lang] && T[lang][key]) || T.en[key] || key;
        if (vars) Object.keys(vars).forEach(k => { str = str.replace(`{${k}}`, vars[k]); });
        return str;
    };
    const fmt = (n) => Number(n).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { useGrouping: 'always' });
    const fmt1 = (n) => Number(n).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

    /* ---------------------------------------------------
       Intro : un clic ouvre un iris centré sur le point cliqué.
       Une fois vue, l'intro est sautée pour la session.
    --------------------------------------------------- */
    const intro = $('#intro-screen');
    if (intro && !html.classList.contains('intro-skip')) {
        let exited = false;
        const exitIntro = (x, y) => {
            if (exited) return;
            exited = true;
            intro.style.setProperty('--reveal-x', `${x}%`);
            intro.style.setProperty('--reveal-y', `${y}%`);
            intro.classList.add('intro-exit');
            try { sessionStorage.setItem('liquid-intro-seen', '1'); } catch (e) { /* no-op */ }
            const done = () => html.classList.add('intro-skip');
            intro.addEventListener('transitionend', (e) => { if (e.propertyName === 'clip-path') done(); }, { once: true });
            setTimeout(done, 1400); // filet de sécurité
        };

        intro.addEventListener('click', (e) => {
            const r = intro.getBoundingClientRect();
            exitIntro(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
        });
        intro.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); exitIntro(50, 50); }
        });
        const skip = $('#intro-skip');
        if (skip) skip.addEventListener('click', (e) => { e.stopPropagation(); exitIntro(50, 50); });
    }

    /* ---------------------------------------------------
       Menu mobile
    --------------------------------------------------- */
    const burger = $('#mobile-menu-btn');
    const menu = $('#mobile-menu');
    const overlay = $('#mobile-menu-overlay');
    const menuClose = $('#mobile-menu-close');

    const setMenu = (open) => {
        if (!burger || !menu || !overlay) return;
        menu.classList.toggle('is-open', open);
        overlay.classList.toggle('is-visible', open);
        overlay.setAttribute('aria-hidden', open ? 'false' : 'true');
        document.body.classList.toggle('menu-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        (open ? menuClose : burger).focus({ preventScroll: true });
    };

    if (burger && menu && overlay) {
        burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
        if (menuClose) menuClose.addEventListener('click', () => setMenu(false));
        overlay.addEventListener('click', () => setMenu(false));
        $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 920 && burger.getAttribute('aria-expanded') === 'true') setMenu(false);
        }, { passive: true });
    }

    /* ---------------------------------------------------
       Thème clair / sombre
    --------------------------------------------------- */
    const themeButtons = $$('.theme-toggle');
    const applyTheme = (theme) => {
        html.setAttribute('data-theme', theme);
        themeButtons.forEach(b => b.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false'));
        store.set('liquid-theme', theme);
    };
    themeButtons.forEach(b => b.addEventListener('click', () => {
        applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    }));
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

    /* ---------------------------------------------------
       Rail des saveurs : la tuile survolée / focus s'ouvre
       (sur écran large avec souris ; en carrousel sinon,
       toutes les descriptions restent visibles). Synchronisée
       avec les points de couleur sous le rail.
    --------------------------------------------------- */
    const tiles = $$('#flavor-rail .tile');
    const railDots = $$('.rail-dot');
    const canHover = window.matchMedia('(hover: hover) and (min-width: 1100px)');
    const flavorSection = $('#flavors');
    const activate = (tile) => {
        tiles.forEach(x => x.classList.toggle('is-active', x === tile));
        const i = tiles.indexOf(tile);
        // Le fond de toute la section prend la couleur de la saveur active (voir #flavors[data-flavor] en CSS)
        if (flavorSection && i >= 0) flavorSection.setAttribute('data-flavor', String(i));
        railDots.forEach((dot, di) => {
            const active = di === i;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-selected', active ? 'true' : 'false');
        });
    };

    tiles.forEach((tile, i) => {
        tile.addEventListener('mouseenter', () => { if (canHover.matches) activate(tile); });
        tile.addEventListener('focus', () => activate(tile));
        tile.addEventListener('click', () => activate(tile));
        tile.addEventListener('keydown', (e) => {
            const next = e.key === 'ArrowRight' ? tiles[i + 1] : e.key === 'ArrowLeft' ? tiles[i - 1] : null;
            if (next) { e.preventDefault(); next.focus(); }
        });
    });
    const rail = $('#flavor-rail');
    railDots.forEach((dot, i) => {
        dot.addEventListener('click', () => {
            if (!tiles[i]) return;
            activate(tiles[i]);
            // En carrousel (mobile / tablette), on amène aussi la tuile au centre
            if (!canHover.matches && rail) {
                const target = tiles[i].offsetLeft - (rail.clientWidth - tiles[i].offsetWidth) / 2;
                rail.scrollTo({ left: target, behavior: 'smooth' });
            }
        });
    });

    // En carrousel, la saveur active (donc la couleur de fond) suit la tuile la plus proche du centre
    if (rail) {
        let ticking = false;
        rail.addEventListener('scroll', () => {
            if (canHover.matches || ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                ticking = false;
                const center = rail.scrollLeft + rail.clientWidth / 2;
                let best = tiles[0], bestDist = Infinity;
                tiles.forEach(t => {
                    const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - center);
                    if (d < bestDist) { bestDist = d; best = t; }
                });
                if (best && !best.classList.contains('is-active')) activate(best);
            });
        }, { passive: true });
    }

    /* ---------------------------------------------------
       Apparition douce des en-têtes de section au scroll
       (un seul mouvement par section, pas de répétition
       par carte) + remplissage animé des jauges bio-formule
       + compteurs animés (hero stats, impact stats).
    --------------------------------------------------- */
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if ('IntersectionObserver' in window) {
        // En-têtes de section
        $$('.section-head, .split-text').forEach(el => el.classList.add('reveal'));
        const headObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('in-view');
                headObserver.unobserve(entry.target);
            });
        }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
        $$('.reveal').forEach(el => headObserver.observe(el));

        // Jauges bio-formule
        const metersEl = $('.meters');
        if (metersEl) {
            metersEl.classList.add('js-anim');
            const meterObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add('in-view');
                    meterObserver.unobserve(entry.target);
                });
            }, { threshold: 0.4 });
            meterObserver.observe(metersEl);
        }

        // Compteurs animés
        const countEls = $$('[data-countup]');
        const animateCount = (el) => {
            const target = parseFloat(el.getAttribute('data-countup'));
            const suffix = el.getAttribute('data-suffix') || '';
            if (prefersReducedMotion || !isFinite(target)) {
                el.textContent = fmt(target) + suffix;
                return;
            }
            const duration = 1100;
            const start = performance.now();
            const step = (now) => {
                const p = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = fmt(Math.round(target * eased)) + suffix;
                if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };
        if (countEls.length) {
            const countObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    animateCount(entry.target);
                    countObserver.unobserve(entry.target);
                });
            }, { threshold: 0.6 });
            countEls.forEach(el => countObserver.observe(el));
        }
    }

    /* ---------------------------------------------------
       Pas : un seul état partagé entre le convertisseur de
       l'app, la maquette du téléphone et l'onglet Fitness.
    --------------------------------------------------- */
    const MIN_STEPS = 1000;
    const MAX_STEPS = 25000;
    const STEPS_PER_POINT = 10;
    const CAN_COST = 150;
    const CAN_COST_HEAT = 90; // −40 % en mode canicule
    const TIERS = [
        { steps: 10000, discount: 10 },
        { steps: 25000, discount: 20 },
        { steps: 35000, discount: 25 }
    ];

    let steps = 8420;
    let heatwave = false;

    const track = $('#custom-slider-track');
    const fill = $('#custom-slider-fill');
    const thumb = $('#custom-slider-thumb');
    const sliderVal = $('#step-slider-val');
    const pedometer = $('#pedometer-display');
    const pointsEl = $('#points-display');
    const rewardsEl = $('#calculated-rewards');
    const ring = $('#ring-progress');
    const kcalEl = $('#kcal-display');
    const kmEl = $('#km-display');

    const fStepsEl = $('#fitness-steps-display');
    const fPointsEl = $('#fitness-points-display');
    const fCanPrice = $('#fitness-can-price');
    const fFeedback = $('#fitness-feedback');
    const heatBtn = $('#heatwave-toggle');
    const heatBanner = $('#heatwave-banner');
    const redeemMembership = $('#fitness-redeem-membership');
    const redeemCan = $('#fitness-redeem-can');
    const tierEls = $$('.fitness-tier');

    const points = () => Math.floor(steps / STEPS_PER_POINT);
    const canCost = () => (heatwave ? CAN_COST_HEAT : CAN_COST);
    const bestTier = () => TIERS.filter(x => steps >= x.steps).pop() || null;

    function renderSteps() {
        const percent = ((steps - MIN_STEPS) / (MAX_STEPS - MIN_STEPS)) * 100;
        const label = t('app.stepsval', { n: fmt(steps) });

        if (fill) fill.style.width = `${percent}%`;
        if (thumb) thumb.style.left = `${percent}%`;
        if (track) {
            track.setAttribute('aria-valuenow', String(steps));
            track.setAttribute('aria-valuetext', label);
        }
        if (sliderVal) sliderVal.textContent = label;
        if (pedometer) pedometer.textContent = fmt(steps);
        if (pointsEl) pointsEl.textContent = `${fmt(points())} PTS`;
        if (rewardsEl) rewardsEl.textContent = t('app.rewards', { n: fmt(Math.floor(steps / 150)) });
        if (kcalEl) kcalEl.textContent = fmt(Math.floor(steps * 0.04));
        if (kmEl) kmEl.textContent = fmt1(steps * 0.00075);
        if (ring) ring.setAttribute('stroke-dasharray', `${Math.min((steps / MAX_STEPS) * 100, 100)}, 100`);

        if (fStepsEl) fStepsEl.textContent = label;
        if (fPointsEl) fPointsEl.textContent = fmt(points());
        if (fCanPrice) fCanPrice.textContent = t('unit.ptsval', { n: canCost() });
        tierEls.forEach(el => {
            const need = parseInt(el.getAttribute('data-tier-steps'), 10);
            const n = $('.n', el);
            if (n) n.textContent = fmt(need);
            el.classList.toggle('tier-reached', steps >= need);
        });
    }

    function setStepsFromX(clientX) {
        const rect = track.getBoundingClientRect();
        const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        steps = Math.round(MIN_STEPS + ratio * (MAX_STEPS - MIN_STEPS));
        renderSteps();
    }

    if (track) {
        let dragging = false;
        let queued = false;
        let lastX = 0;

        track.addEventListener('pointerdown', (e) => {
            dragging = true;
            track.setPointerCapture(e.pointerId);
            setStepsFromX(e.clientX);
        });
        track.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            lastX = e.clientX;
            if (queued) return;
            queued = true;
            requestAnimationFrame(() => { setStepsFromX(lastX); queued = false; });
        }, { passive: true });
        const stop = (e) => {
            dragging = false;
            try { track.releasePointerCapture(e.pointerId); } catch (err) { /* no-op */ }
        };
        track.addEventListener('pointerup', stop);
        track.addEventListener('pointercancel', stop);

        track.addEventListener('keydown', (e) => {
            const big = e.shiftKey ? 2500 : 500;
            let next = null;
            if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = steps + big;
            else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = steps - big;
            else if (e.key === 'Home') next = MIN_STEPS;
            else if (e.key === 'End') next = MAX_STEPS;
            if (next === null) return;
            e.preventDefault();
            steps = Math.min(MAX_STEPS, Math.max(MIN_STEPS, next));
            renderSteps();
        });
    }

    /* Fitness Park */
    const say = (msg) => { if (fFeedback) fFeedback.textContent = msg; };

    if (heatBtn) {
        heatBtn.addEventListener('click', () => {
            heatwave = !heatwave;
            heatBtn.setAttribute('aria-pressed', heatwave ? 'true' : 'false');
            if (heatBanner) heatBanner.hidden = !heatwave;
            renderSteps();
        });
    }

    if (redeemMembership) {
        redeemMembership.addEventListener('click', () => {
            const tier = bestTier();
            if (tier) {
                say(t('fitness.fb.tier', { steps: fmt(steps), pct: tier.discount }));
            } else {
                const first = TIERS[0];
                say(t('fitness.fb.tierMissing', { n: fmt(first.steps - steps), pct: first.discount }));
            }
        });
    }

    if (redeemCan) {
        redeemCan.addEventListener('click', () => {
            const cost = canCost();
            if (points() >= cost) {
                say(t('fitness.fb.canOk', { cost }));
            } else {
                const missing = cost - points();
                say(t('fitness.fb.canMissing', { n: fmt(missing), steps: fmt(missing * STEPS_PER_POINT) }));
            }
        });
    }

    /* ---------------------------------------------------
       Langue
    --------------------------------------------------- */
    const langButtons = $$('[data-lang-btn]');

    function applyLanguage(next) {
        if (!T[next]) return;
        lang = next;
        $$('[data-i18n]').forEach(el => {
            const value = T[lang][el.getAttribute('data-i18n')];
            if (value !== undefined) el.textContent = value;
        });
        html.setAttribute('data-lang', lang);
        html.setAttribute('lang', lang);
        langButtons.forEach(b => b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === lang ? 'true' : 'false'));
        say('');
        renderSteps();
        store.set('liquid-lang', lang);
    }
    langButtons.forEach(b => b.addEventListener('click', () => applyLanguage(b.getAttribute('data-lang-btn'))));
    applyLanguage(lang);

    /* ---------------------------------------------------
       Carte des stations : zoom (boutons, Ctrl + molette)
       et déplacement (drag) quand la carte est zoomée.
    --------------------------------------------------- */
    const viewport = $('#grid-map-viewport');
    const canvas = $('#grid-map-canvas');

    if (viewport && canvas) {
        let scale = 1, x = 0, y = 0;
        const MIN = 1, MAX = 3;

        const paint = () => {
            const limit = (scale - 1) * 140;
            x = Math.max(-limit, Math.min(limit, x));
            y = Math.max(-limit, Math.min(limit, y));
            canvas.style.transform = `scale(${scale}) translate(${x}px, ${y}px)`;
        };
        const zoom = (next) => { scale = Math.max(MIN, Math.min(MAX, next)); paint(); };

        const zin = $('#map-zoom-in');
        const zout = $('#map-zoom-out');
        const zreset = $('#map-zoom-reset');
        if (zin) zin.addEventListener('click', () => zoom(scale + 0.4));
        if (zout) zout.addEventListener('click', () => zoom(scale - 0.4));
        if (zreset) zreset.addEventListener('click', () => { scale = 1; x = 0; y = 0; paint(); });

        // On ne détourne la molette que pour Ctrl / ⌘ (ou pincement trackpad) :
        // le scroll normal de la page ne se fait plus piéger par la carte.
        viewport.addEventListener('wheel', (e) => {
            if (!e.ctrlKey && !e.metaKey) return;
            e.preventDefault();
            zoom(scale + (e.deltaY > 0 ? -0.2 : 0.2));
        }, { passive: false });

        let panning = false, startX = 0, startY = 0, originX = 0, originY = 0;
        viewport.addEventListener('pointerdown', (e) => {
            if (scale <= 1 || e.target.closest('.map-controls')) return;
            panning = true;
            viewport.classList.add('is-panning');
            startX = e.clientX; startY = e.clientY; originX = x; originY = y;
            viewport.setPointerCapture(e.pointerId);
        });
        viewport.addEventListener('pointermove', (e) => {
            if (!panning) return;
            x = originX + (e.clientX - startX) / scale;
            y = originY + (e.clientY - startY) / scale;
            paint();
        });
        const endPan = (e) => {
            panning = false;
            viewport.classList.remove('is-panning');
            try { viewport.releasePointerCapture(e.pointerId); } catch (err) { /* no-op */ }
        };
        viewport.addEventListener('pointerup', endPan);
        viewport.addEventListener('pointercancel', endPan);
    }

    /* ---------------------------------------------------
       Vote : un seul vote par personne (localStorage)
    --------------------------------------------------- */
    const voteOptions = $('#vote-options');
    const voteThanks = $('#vote-thankyou');
    const lockVote = () => {
        if (voteOptions) voteOptions.hidden = true;
        if (voteThanks) voteThanks.hidden = false;
    };

    if (store.get('liquid-flavor-vote') !== null) lockVote();
    $$('.vote').forEach(btn => btn.addEventListener('click', () => {
        if (store.get('liquid-flavor-vote') !== null) return;
        store.set('liquid-flavor-vote', btn.getAttribute('data-flavor'));
        if (voteThanks) voteThanks.style.setProperty('--vote-c', btn.style.getPropertyValue('--c'));
        lockVote();
    }));
})();
