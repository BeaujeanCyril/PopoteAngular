import { Component } from '@angular/core';

@Component({
  selector: 'app-guide',
  standalone: true,
  template: `
    <section class="section">
      <h2 class="section-title">\u2753 Guide d'utilisation</h2>

      <div class="guide-intro">
        <p class="guide-text">
          Bienvenue sur <strong>Popote</strong>, votre assistant cuisine du quotidien !
          Voici comment tirer le meilleur parti de l'application.
        </p>
      </div>

      <div class="guide-section">
        <h3 class="guide-subtitle">\uD83E\uDE84 Planificateur de menus</h3>
        <div class="guide-steps">
          <div class="guide-step">
            <span class="guide-step-num">1</span>
            <div>
              <strong>Configurez votre profil</strong>
              <p class="guide-text">Indiquez le nombre de personnes, les jours \u00e0 planifier, votre budget et vos pr\u00e9f\u00e9rences alimentaires (r\u00e9gimes, allergies).</p>
            </div>
          </div>
          <div class="guide-step">
            <span class="guide-step-num">2</span>
            <div>
              <strong>Affinez vos choix</strong>
              <p class="guide-text">S\u00e9lectionnez les cuisines souhait\u00e9es, le temps de pr\u00e9paration max, les types de repas (d\u00eener, souper, go\u00fbter) et ajoutez vos ingr\u00e9dients disponibles.</p>
            </div>
          </div>
          <div class="guide-step">
            <span class="guide-step-num">3</span>
            <div>
              <strong>G\u00e9n\u00e9rez votre menu</strong>
              <p class="guide-text">Cliquez sur "G\u00e9n\u00e9rer mon menu" pour obtenir un planning personnalis\u00e9. Vous pouvez rafra\u00eechir ou supprimer chaque repas individuellement.</p>
            </div>
          </div>
          <div class="guide-step">
            <span class="guide-step-num">4</span>
            <div>
              <strong>Liste de courses</strong>
              <p class="guide-text">La liste de courses est g\u00e9n\u00e9r\u00e9e automatiquement, class\u00e9e par cat\u00e9gorie. Les ingr\u00e9dients que vous avez d\u00e9j\u00e0 sont exclus.</p>
            </div>
          </div>
          <div class="guide-step">
            <span class="guide-step-num">5</span>
            <div>
              <strong>Sauvegardez et exportez</strong>
              <p class="guide-text">Sauvegardez vos menus pr\u00e9f\u00e9r\u00e9s pour les retrouver plus tard, ou exportez-les en JSON.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="guide-section">
        <h3 class="guide-subtitle">\uD83D\uDCD6 Catalogue</h3>
        <div class="guide-steps">
          <div class="guide-step">
            <span class="guide-step-num">\uD83D\uDD0D</span>
            <div>
              <strong>Recherchez et filtrez</strong>
              <p class="guide-text">Utilisez la barre de recherche et les filtres (cuisine, dur\u00e9e, budget, cat\u00e9gorie) pour trouver la recette id\u00e9ale parmi les 547 disponibles.</p>
            </div>
          </div>
          <div class="guide-step">
            <span class="guide-step-num">\u2764\uFE0F</span>
            <div>
              <strong>Aimez ou excluez</strong>
              <p class="guide-text">Marquez vos recettes pr\u00e9f\u00e9r\u00e9es avec \u2764\uFE0F et excluez celles que vous n'aimez pas avec \uD83D\uDC4E. Les recettes exclues ne seront jamais propos\u00e9es dans le planificateur.</p>
            </div>
          </div>
          <div class="guide-step">
            <span class="guide-step-num">\uD83D\uDCBE</span>
            <div>
              <strong>Exportez vos pr\u00e9f\u00e9rences</strong>
              <p class="guide-text">Sauvegardez et restaurez vos pr\u00e9f\u00e9rences (likes/dislikes) en JSON pour ne jamais les perdre.</p>
            </div>
          </div>
        </div>
      </div>

      <div class="guide-section">
        <h3 class="guide-subtitle">\u2728 D\u00e9couverte du jour</h3>
        <div class="guide-steps">
          <div class="guide-step">
            <span class="guide-step-num">\uD83C\uDF1F</span>
            <div>
              <strong>Une recette par jour</strong>
              <p class="guide-text">Chaque jour, d\u00e9couvrez une recette originale s\u00e9lectionn\u00e9e parmi les moins connues. Revenez chaque jour pour maintenir votre streak !</p>
            </div>
          </div>
        </div>
      </div>

      <div class="guide-section">
        <h3 class="guide-subtitle">\uD83D\uDCA1 Astuces</h3>
        <div class="guide-tips">
          <p class="guide-tip">\uD83C\uDF31 <strong>Saisonnalit\u00e9 :</strong> S\u00e9lectionnez un mois dans le planificateur pour favoriser les ingr\u00e9dients de saison.</p>
          <p class="guide-tip">\uD83D\uDCB0 <strong>Budget :</strong> Les recettes sont class\u00e9es en 3 niveaux : \uD83D\uDCB0 \u00e9conomique, \uD83D\uDCB0\uD83D\uDCB0 mod\u00e9r\u00e9, \uD83D\uDCB0\uD83D\uDCB0\uD83D\uDCB0 confort.</p>
          <p class="guide-tip">\uD83E\uDD55 <strong>Ingr\u00e9dients disponibles :</strong> Ajoutez ce que vous avez au frigo pour que le planificateur les priorise.</p>
          <p class="guide-tip">\u26A0\uFE0F <strong>Allergies :</strong> Les recettes contenant vos allerg\u00e8nes sont automatiquement exclues du planificateur.</p>
          <p class="guide-tip">\uD83D\uDD04 <strong>Vari\u00e9t\u00e9 :</strong> Le planificateur \u00e9vite de r\u00e9p\u00e9ter les m\u00eames recettes dans un m\u00eame menu.</p>
        </div>
      </div>
    </section>
  `
})
export class GuideComponent {}
