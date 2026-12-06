# LIQUID — single-page concept

Build: single-page-v14-all-section-motion. Version 3.0.

Extract the entire folder, run lancer-site.cmd and open http://127.0.0.1:4173/ . If Node.js is installed, node server.mjs also works. Use Ctrl + F5 after updating. Existing servers must serve this folder.

## Current experience

One page, seven navigation anchors. EN / ES language buttons in the header; English is the default. The selected language is stored locally. The interface, nutrition tables, city information, FAQ, accessibility labels and live converter support both languages. The five product names are translated in Spanish throughout the interface; embedded packaging artwork is preserved.

Mobile app and Fitness have been consolidated into two sections: the interactive phone plus its live slider, followed by four reward cards. The duplicate simulator, experimental sensor counter, wallet redemption UI, history, separate fitness pass and subscription calculator have been removed. Existing local wallet data is not deleted, but no longer used by this simplified concept.

The slider and gauge preview accumulated activity up to 400,000 steps across multiple days. 1,000 steps = 10 points; one carton costs 500 points (50,000 steps). Fitness milestones are 100,000 / 250,000 / 400,000 steps for 10 / 20 / 25 percent. These are simulated rewards; no real partnership or purchase is connected. The phone panels use a compact layout with no internal scrollbar. The gauge value is centred and smaller, with the heading above the ring.

Five original GLB product models and manual rotation remain. The lifestyle gallery retains wheel-controlled horizontal movement on desktop, with native touch scrolling on small screens. The four supplied photos assemble in the About us section.

## Flavour vote and centred benefit cards

The three benefit cards now use a centred three-column grid on desktop and a single column on mobile. They no longer run a horizontal scroll animation.

The last navigation entry, Vote, opens the Mango Rush / Coco Chill / Mint Frost section before the footer. One choice per browser is saved in localStorage (liquid-next-flavour-v1); choosing another flavour replaces it. This is a local preference, with no shared totals or server submission. EN and ES are supported. If browser storage is unavailable, the choice lasts for the current page session.

The voting previews load three standalone GLBs: liquid-mango-rush.glb, liquid-coco-chill.glb and liquid-mint-frost.glb. Each contains its front image and matching rear, left and right packaging labels. Drag or use Left/Right arrows to rotate, Home to reset. The Front and Nutrition buttons turn each preview smoothly. Models load near the viewport and render on demand. Original images remain visible if Three.js or WebGL is unavailable; voting works independently of 3D. The earlier full-width green ribbon fix is retained.

## Files

index.html: content and anchors.
i18n.js / translations.js: language state, text and accessibility translation, dynamic updates.
compact.css: consolidated programme, language switch, compact phone layout.
live-converter.js / live-converter.css: live step simulation and SVG gauge.
move-core.mjs: bounded step calculation and discount thresholds.
network.js: city map and menu.
app.js / flavors.js: Three.js models and product information.
ui.js / motion.js / experience.js: animation and interaction.
app-sw.js: versioned network-first cache.

## Validation

JavaScript syntax, HTML nesting, unique IDs, all internal anchors, language catalog, slider limits and reward calculations checked automatically. The lifestyle gallery was visually verified at 1440 × 1000 and 390 × 844, including forward/back wheel movement, language reflow and native horizontal scrolling on the narrow viewport. No physical-device verification.

Run node tests/move.test.mjs for calculation tests. The script also verifies that 50,000 input steps are clamped to 40,000 steps and 4,000 points.

## Concept data

Nutrition values are fictional and identical for all flavours. Station locations are proposed city-level areas, not installed vending addresses. Fitness Park partnership and redemption terms are unconfirmed. kcal are illustrative estimates.

Map outlines: Natural Earth, via https://github.com/datasets/geo-countries . Terrain is illustrative, not measured elevation. The 3D pack graphics retain the supplied product artwork.

## Lifestyle gallery scroll fix

Desktop wheel scrolling maps the gallery position directly to the current vertical position of the lifestyle section, independently of GSAP refreshes. Scrolling back restores the previous photos. Font, language and viewport changes recompute the available travel. The scene remains sticky while the three photos move across it; normal page scrolling resumes after the final photo. Left/Right, Home and End work when the gallery is focused. Small screens and reduced-motion mode retain the native horizontal gallery.

## Embedded packaging labels and motion update

All five original GLB files now embed colour-matched rear nutrition, electrolyte and side-branding textures, with editable SVG sources under assets/packaging. The front photographs, geometry, UV coordinates and caps are preserved. Label materials use KHR_materials_unlit to retain readable colour and contrast. The data is the existing fictional 350 ml concept data, not a validated product formula.

Learn more uses a compact 40 px high button with a separate nutrition link; the action row adapts to EN/ES and narrow screens. The desktop detail model is larger for easier inspection. Motion takes cues from https://yaas-energy.com/: progressive line entrances, soft staggered card reveals, restrained photo assembly and perspective in the scroll-controlled gallery. Reduced-motion preferences remain supported. The fixed wheel navigation, full-width ribbon, centred benefit cards and local flavour vote remain in place.

## Voting models and animation update

All eight GLBs are self-contained. The five original products retain their 350 ml concept labels. Mango Rush, Coco Chill and Mint Frost use 330 ml labels, matching their front visuals, with the same fictional demonstration values and a visible prototype notice. The new labels use orange, coconut cream with brown lettering, and mint green. Editable SVGs are under assets/packaging.

The voting section now shares the exact FAQ scene colours. Additional finite animations include the introductory cartons arriving from the edges, product text and carton transitions on flavour changes, a short 3D turn when voting previews load, and a selection bounce. Reduced-motion settings disable these effects. There is no permanent 3D animation loop or scroll interception. The fixed gallery, earlier labels, compact Learn more button and local vote storage are preserved.

## Restored animations across all sections

Animated mesh backgrounds, scrolling ribbons (including mobile) and the selected map pin are active again. Fitness and About us use the current section structure. Title entrances, alternating card entrances and the photo assembly now follow native IntersectionObserver visibility and replay when a section is revisited. They do not depend on GSAP or cached scroll positions. Existing GSAP parallax, introductory carton movement, product transitions, the native horizontal lifestyle gallery and all vote interactions are retained. Reduced-motion preferences still disable animation.

Verified in the browser: Stations, Mobile app, Fitness, Impact and About us entrances; replay on return; moving backgrounds and mobile ribbons; EN/ES headings; no horizontal page overflow at 390 px.


### Responsive mobile — décembre 2026

Sur les écrans de 800 px et moins, le carrousel produit affiche une seule bouteille 3D centrée, avec sélection par les flèches et les pastilles. Le cadrage orthographique conserve une largeur minimale pendant la rotation ; les modèles du vote adaptent aussi leur caméra à leur conteneur. Un geste horizontal fait tourner le produit ; un geste vertical conserve le défilement natif et le zoom tactile reste disponible.

`responsive.css` adapte la navigation jusqu’à 1100 px, les sections, la simulation mobile, la nutrition et les cartes. Les tests de cadrage et de direction tactile sont inclus dans `npm test`.

L’intro réserve maintenant une zone pour le visuel et une zone pour le slogan et le bouton, y compris dans un viewport vertical large (jusqu’à 1100 px). Les bouteilles restent derrière le titre. Les ressources modifiées sont versionnées pour éviter qu’un ancien CSS reste affiché sur téléphone.

`carton-drag.mjs` partage la rotation tactile entre les produits et les propositions du vote : un déplacement de 75 % de la zone fait un tour complet. Une inertie courte et bornée accompagne le relâchement ; le défilement vertical, les annulations natives, les commandes de remise à zéro et la réduction des animations restent respectés. `tests/carton-drag.test.mjs` couvre les gestes continus dans les deux sens et ces interruptions.
