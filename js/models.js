// Mysuru's Heritage Trail - 3D Stylized Heritage Models
// Pure CSS/SVG models with isometric depth, lighting, and recognizable silhouettes

/**
 * 1. Mysore Palace (Amba Vilas)
 * Facade with golden ribbed domes, ornate multi-tiered arches, and illuminated lanterns
 */
export function getMysorePalaceModel() {
  return `
    <div class="place-3d-model" data-model="mysore-palace">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="mp-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFE082"/>
              <stop offset="50%" stop-color="#F4C95D"/>
              <stop offset="100%" stop-color="#C8963E"/>
            </linearGradient>
            <linearGradient id="mp-maroon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#8E2F27"/>
              <stop offset="100%" stop-color="#5C1D18"/>
            </linearGradient>
            <linearGradient id="mp-plinth" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#E8E2D2"/>
              <stop offset="100%" stop-color="#BAAF98"/>
            </linearGradient>
          </defs>

          <!-- Pedestal Base -->
          <polygon points="15,145 185,145 175,152 25,152" fill="#8C826F"/>
          <rect x="20" y="136" width="160" height="9" rx="2" fill="url(#mp-plinth)"/>

          <!-- Main Palace Lower Wing (Arcade) -->
          <rect x="30" y="85" width="140" height="51" rx="2" fill="url(#mp-maroon)"/>
          
          <!-- Lower Level Arches -->
          <path d="M 38,136 V 110 Q 48,98 58,110 V 136 Z" fill="#FFE082"/>
          <path d="M 64,136 V 110 Q 74,98 84,110 V 136 Z" fill="#FFE082"/>
          <path d="M 90,136 V 104 Q 100,90 110,104 V 136 Z" fill="#FFF8E1"/>
          <path d="M 116,136 V 110 Q 126,98 136,110 V 136 Z" fill="#FFE082"/>
          <path d="M 142,136 V 110 Q 152,98 162,110 V 136 Z" fill="#FFE082"/>

          <!-- Upper Balcony & Colonnade -->
          <rect x="26" y="80" width="148" height="6" fill="#F4C95D"/>
          <rect x="35" y="60" width="130" height="20" fill="#7B2D26"/>
          
          <!-- Upper Row of Miniature Arches -->
          <circle cx="50" cy="70" r="4" fill="#FFE082"/>
          <circle cx="70" cy="70" r="4" fill="#FFE082"/>
          <circle cx="100" cy="68" r="6" fill="#FFF8E1"/>
          <circle cx="130" cy="70" r="4" fill="#FFE082"/>
          <circle cx="150" cy="70" r="4" fill="#FFE082"/>

          <!-- Central Grand Durbar Pavilion -->
          <rect x="76" y="44" width="48" height="18" rx="2" fill="url(#mp-maroon)"/>
          <rect x="72" y="40" width="56" height="5" fill="#F4C95D"/>

          <!-- Corner Left Tower & Dome -->
          <rect x="22" y="55" width="20" height="81" fill="#63221C"/>
          <path d="M 22,55 Q 32,32 42,55 Z" fill="url(#mp-gold)"/>
          <line x1="32" y1="32" x2="32" y2="24" stroke="#F4C95D" stroke-width="2"/>
          <circle cx="32" cy="24" r="2" fill="#FFE082"/>

          <!-- Corner Right Tower & Dome -->
          <rect x="158" y="55" width="20" height="81" fill="#63221C"/>
          <path d="M 158,55 Q 168,32 178,55 Z" fill="url(#mp-gold)"/>
          <line x1="168" y1="32" x2="168" y2="24" stroke="#F4C95D" stroke-width="2"/>
          <circle cx="168" cy="24" r="2" fill="#FFE082"/>

          <!-- Central Sovereign Golden Dome -->
          <path d="M 74,40 Q 100,10 126,40 Z" fill="url(#mp-gold)"/>
          <path d="M 86,40 Q 100,14 114,40 Z" fill="#FFE082" opacity="0.6"/>
          <line x1="100" y1="12" x2="100" y2="3" stroke="#F4C95D" stroke-width="2.5"/>
          <circle cx="100" cy="3" r="3" fill="#FFE082"/>

          <!-- Golden Illumination Dots -->
          <circle cx="32" cy="80" r="1.5" fill="#FFF8E1"/>
          <circle cx="60" cy="80" r="1.5" fill="#FFF8E1"/>
          <circle cx="100" cy="80" r="1.5" fill="#FFF8E1"/>
          <circle cx="140" cy="80" r="1.5" fill="#FFF8E1"/>
          <circle cx="168" cy="80" r="1.5" fill="#FFF8E1"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 2. Jaganmohan Palace
 * Royal pavilion with stepped tiered gables, multi-columned veranda, and classical artwork portal
 */
export function getJaganmohanPalaceModel() {
  return `
    <div class="place-3d-model" data-model="jaganmohan-palace">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="jm-facade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FFFDF6"/>
              <stop offset="100%" stop-color="#EADBBA"/>
            </linearGradient>
            <linearGradient id="jm-maroon" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#8B2D26"/>
              <stop offset="100%" stop-color="#601B15"/>
            </linearGradient>
          </defs>

          <!-- Base Steps Plinth -->
          <polygon points="20,146 180,146 170,152 30,152" fill="#B4A891"/>
          <rect x="25" y="138" width="150" height="8" rx="2" fill="#D8CFB8"/>

          <!-- Main Royal Gallery Pavilion -->
          <rect x="35" y="75" width="130" height="63" rx="2" fill="url(#jm-facade)"/>

          <!-- Stepped Ornate Tiered Gable Roof -->
          <polygon points="25,75 175,75 160,56 40,56" fill="url(#jm-maroon)"/>
          <polygon points="42,56 158,56 145,40 55,40" fill="#7B2D26"/>
          <polygon points="60,40 140,40 125,26 75,26" fill="#601B15"/>

          <!-- Central Royal Ornamental Crest -->
          <circle cx="100" cy="22" r="8" fill="#F4C95D"/>
          <circle cx="100" cy="22" r="5" fill="#7B2D26"/>
          <polygon points="100,10 97,16 103,16" fill="#F4C95D"/>

          <!-- Classical Colonnade Veranda (6 Pillars) -->
          <rect x="35" y="70" width="130" height="5" fill="#F4C95D"/>
          <line x1="45" y1="75" x2="45" y2="138" stroke="#7B2D26" stroke-width="4"/>
          <line x1="67" y1="75" x2="67" y2="138" stroke="#7B2D26" stroke-width="4"/>
          <line x1="89" y1="75" x2="89" y2="138" stroke="#7B2D26" stroke-width="4"/>
          <line x1="111" y1="75" x2="111" y2="138" stroke="#7B2D26" stroke-width="4"/>
          <line x1="133" y1="75" x2="133" y2="138" stroke="#7B2D26" stroke-width="4"/>
          <line x1="155" y1="75" x2="155" y2="138" stroke="#7B2D26" stroke-width="4"/>

          <!-- Central Gallery Portal & Frame ('Glow of Hope') -->
          <rect x="88" y="94" width="24" height="44" rx="2" fill="#2E1B17"/>
          <rect x="92" y="99" width="16" height="24" rx="1" fill="#F4C95D"/>
          <circle cx="100" cy="108" r="4" fill="#FFE082"/>
          <polygon points="100,111 98,118 102,118" fill="#FF8F00"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 3. St. Philomena's Church
 * Soaring twin Gothic spires, central stained-glass rose window, and pointed arch portal
 */
export function getStPhilomenasChurchModel() {
  return `
    <div class="place-3d-model" data-model="st-philomenas-church">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sp-stone" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#ECE7DC"/>
              <stop offset="50%" stop-color="#DDD6C5"/>
              <stop offset="100%" stop-color="#BFB6A0"/>
            </linearGradient>
            <linearGradient id="sp-rose" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#E91E63"/>
              <stop offset="50%" stop-color="#3F51B5"/>
              <stop offset="100%" stop-color="#F4C95D"/>
            </linearGradient>
          </defs>

          <!-- Base Cathedral Plinth -->
          <rect x="30" y="142" width="140" height="7" rx="1" fill="#9C927F"/>

          <!-- Central Cathedral Nave Block -->
          <polygon points="65,142 65,70 100,42 135,70 135,142" fill="url(#sp-stone)"/>

          <!-- Left Tower & Towering Spire -->
          <rect x="36" y="65" width="30" height="77" fill="url(#sp-stone)"/>
          <polygon points="36,65 66,65 51,12" fill="#A89E88"/>
          <!-- Left Spire Finial Cross -->
          <line x1="51" y1="12" x2="51" y2="4" stroke="#F4C95D" stroke-width="2"/>
          <line x1="47" y1="7" x2="55" y2="7" stroke="#F4C95D" stroke-width="1.8"/>

          <!-- Right Tower & Towering Spire -->
          <rect x="134" y="65" width="30" height="77" fill="#C4BCAB"/>
          <polygon points="134,65 164,65 149,12" fill="#8E8572"/>
          <!-- Right Spire Finial Cross -->
          <line x1="149" y1="12" x2="149" y2="4" stroke="#F4C95D" stroke-width="2"/>
          <line x1="145" y1="7" x2="153" y2="7" stroke="#F4C95D" stroke-width="1.8"/>

          <!-- Gothic Spire Tracery Slits -->
          <polygon points="48,80 54,80 51,70" fill="#7B2D26"/>
          <polygon points="146,80 152,80 149,70" fill="#7B2D26"/>

          <!-- Central Stained-Glass Rose Window -->
          <circle cx="100" cy="72" r="16" fill="url(#sp-rose)" stroke="#F4C95D" stroke-width="2.5"/>
          <circle cx="100" cy="72" r="6" fill="#FFF8E1"/>
          <line x1="100" y1="56" x2="100" y2="88" stroke="#F4C95D" stroke-width="1.5"/>
          <line x1="84" y1="72" x2="116" y2="72" stroke="#F4C95D" stroke-width="1.5"/>

          <!-- Gothic Pointed Arch Entrance Portal -->
          <path d="M 85,142 V 118 Q 100,98 115,118 V 142 Z" fill="#5C1D18"/>
          <path d="M 90,142 V 122 Q 100,105 110,122 V 142 Z" fill="#2E110E"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 4. Devaraja Market
 * Heritage market stall with striped awning, colonial clock tower, and colorful mounds of spices/flowers
 */
export function getDevarajaMarketModel() {
  return `
    <div class="place-3d-model" data-model="devaraja-market">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="dm-wood" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#A2703F"/>
              <stop offset="100%" stop-color="#6B4423"/>
            </linearGradient>
          </defs>

          <!-- Heritage Market Clock Tower in Background -->
          <rect x="88" y="18" width="24" height="60" fill="#B3392F"/>
          <polygon points="84,18 116,18 100,4" fill="#F4C95D"/>
          <circle cx="100" cy="36" r="7" fill="#FFF8E1" stroke="#4A3728" stroke-width="1.5"/>
          <line x1="100" y1="36" x2="100" y2="32" stroke="#4A3728" stroke-width="1.2"/>
          <line x1="100" y1="36" x2="103" y2="36" stroke="#4A3728" stroke-width="1.2"/>

          <!-- Market Floor & Stone Plinth -->
          <polygon points="20,146 180,146 168,153 32,153" fill="#8C7A6B"/>
          <rect x="30" y="138" width="140" height="8" rx="2" fill="#DDD4C4"/>

          <!-- Timber Stall Posts -->
          <rect x="40" y="80" width="6" height="58" fill="url(#dm-wood)"/>
          <rect x="154" y="80" width="6" height="58" fill="url(#dm-wood)"/>
          <rect x="97" y="80" width="6" height="58" fill="url(#dm-wood)"/>

          <!-- Scalloped Heritage Striped Awning -->
          <polygon points="30,80 170,80 162,56 38,56" fill="#7B2D26"/>
          <!-- Awning Stripes -->
          <polygon points="46,56 56,56 50,80 39,80" fill="#FFF8E1"/>
          <polygon points="70,56 80,56 75,80 64,80" fill="#FFF8E1"/>
          <polygon points="94,56 104,56 100,80 89,80" fill="#FFF8E1"/>
          <polygon points="118,56 128,56 125,80 114,80" fill="#FFF8E1"/>
          <polygon points="142,56 152,56 150,80 139,80" fill="#FFF8E1"/>
          
          <!-- Scallop Valance Flaps -->
          <path d="M 30,80 Q 36,87 42,80 Q 48,87 54,80 Q 60,87 66,80 Q 72,87 78,80 Q 84,87 90,80 Q 96,87 102,80 Q 108,87 114,80 Q 120,87 126,80 Q 132,87 138,80 Q 144,87 150,80 Q 156,87 162,80 Q 168,87 170,80" fill="none" stroke="#F4C95D" stroke-width="2.5"/>

          <!-- Market Display Counter -->
          <rect x="36" y="112" width="128" height="26" rx="2" fill="url(#dm-wood)"/>

          <!-- Colorful Heritage Conical Spice/Flower Pyramids -->
          <!-- Turmeric (Yellow Gold) -->
          <polygon points="48,112 66,112 57,94" fill="#F4C95D"/>
          <!-- Vermilion Kumkum (Deep Crimson) -->
          <polygon points="72,112 90,112 81,90" fill="#D32F2F"/>
          <!-- Mysore Mallige Jasmine (Ivory White) -->
          <polygon points="96,112 114,112 105,92" fill="#FFF8E1"/>
          <!-- Betel Leaf Greens -->
          <polygon points="120,112 138,112 129,94" fill="#388E3C"/>
          <!-- Mysore Sandalwood Powder -->
          <polygon points="142,112 158,112 150,96" fill="#D7CCC8"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 5. Karanji Lake
 * Shimmering lake ripples, curved footbridge, green sanctuary island, and royal gazebo
 */
export function getKaranjiLakeModel() {
  return `
    <div class="place-3d-model" data-model="karanji-lake">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="kl-water" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#80DEEA"/>
              <stop offset="50%" stop-color="#26C6DA"/>
              <stop offset="100%" stop-color="#00838F"/>
            </linearGradient>
            <linearGradient id="kl-island" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#66BB6A"/>
              <stop offset="100%" stop-color="#2E7D32"/>
            </linearGradient>
          </defs>

          <!-- Isometric Lake Basin -->
          <ellipse cx="100" cy="116" rx="85" ry="32" fill="#006064" opacity="0.4"/>
          <ellipse cx="100" cy="112" rx="85" ry="32" fill="url(#kl-water)"/>
          
          <!-- Translucent Water Ripple Rings -->
          <ellipse cx="100" cy="114" rx="72" ry="24" fill="none" stroke="#E0F7FA" stroke-width="1.5" opacity="0.7"/>
          <ellipse cx="85" cy="110" rx="45" ry="15" fill="none" stroke="#FFFFFF" stroke-width="1" opacity="0.6"/>

          <!-- Green Sanctuary Island -->
          <ellipse cx="90" cy="98" rx="42" ry="18" fill="url(#kl-island)"/>

          <!-- Arched Stone Footbridge -->
          <path d="M 28,118 Q 58,96 85,102" fill="none" stroke="#FFF8E1" stroke-width="4"/>
          <path d="M 28,121 Q 58,99 85,105" fill="none" stroke="#7B2D26" stroke-width="2"/>

          <!-- Island Royal Gazebo / Viewing Pavilion -->
          <rect x="80" y="68" width="20" height="18" fill="none"/>
          <line x1="82" y1="68" x2="82" y2="86" stroke="#7B2D26" stroke-width="2"/>
          <line x1="90" y1="68" x2="90" y2="86" stroke="#7B2D26" stroke-width="2"/>
          <line x1="98" y1="68" x2="98" y2="86" stroke="#7B2D26" stroke-width="2"/>
          
          <!-- Gazebo Golden Dome & Spire -->
          <path d="M 76,68 Q 90,48 104,68 Z" fill="#F4C95D"/>
          <line x1="90" y1="50" x2="90" y2="42" stroke="#F4C95D" stroke-width="2"/>
          <circle cx="90" cy="42" r="2" fill="#FFE082"/>

          <!-- Weeping Willow & Flora on Island -->
          <circle cx="114" cy="90" r="10" fill="#388E3C" opacity="0.9"/>
          <circle cx="120" cy="94" r="7" fill="#4CAF50"/>
          <circle cx="68" cy="100" r="6" fill="#81C784"/>

          <!-- Water Bird (Pelican / Painted Stork) Silhouettes -->
          <path d="M 145,116 Q 148,110 152,112 Q 155,114 153,118 Z" fill="#FFFFFF"/>
          <path d="M 134,124 Q 137,118 141,120 Q 144,122 142,126 Z" fill="#FFFFFF"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 6. Mysore Zoo
 * Regal Mysore elephant silhouette with royal headdress, howdah drape, and tropical palms
 */
export function getMysoreZooModel() {
  return `
    <div class="place-3d-model" data-model="mysore-zoo">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="mz-elephant" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#607D8B"/>
              <stop offset="100%" stop-color="#37474F"/>
            </linearGradient>
            <linearGradient id="mz-gold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFE082"/>
              <stop offset="100%" stop-color="#F4C95D"/>
            </linearGradient>
          </defs>

          <!-- Pedestal Grass Mound -->
          <ellipse cx="100" cy="144" rx="75" ry="12" fill="#4E342E" opacity="0.3"/>
          <ellipse cx="100" cy="140" rx="72" ry="10" fill="#558B2F"/>

          <!-- Tropical Palm Fronds in Background -->
          <path d="M 35,140 Q 30,85 20,60" fill="none" stroke="#795548" stroke-width="3"/>
          <path d="M 20,60 Q 5,50 0,65" fill="none" stroke="#2E7D32" stroke-width="2.5"/>
          <path d="M 20,60 Q 20,40 32,50" fill="none" stroke="#2E7D32" stroke-width="2.5"/>
          <path d="M 20,60 Q 35,62 30,78" fill="none" stroke="#2E7D32" stroke-width="2.5"/>

          <path d="M 165,140 Q 170,85 180,60" fill="none" stroke="#795548" stroke-width="3"/>
          <path d="M 180,60 Q 195,50 200,65" fill="none" stroke="#2E7D32" stroke-width="2.5"/>
          <path d="M 180,60 Q 180,40 168,50" fill="none" stroke="#2E7D32" stroke-width="2.5"/>

          <!-- Stylized Elephant Body -->
          <!-- Legs -->
          <rect x="75" y="100" width="14" height="38" rx="4" fill="#37474F"/>
          <rect x="94" y="102" width="13" height="36" rx="4" fill="#263238"/>
          <rect x="118" y="102" width="13" height="36" rx="4" fill="#263238"/>
          <rect x="135" y="100" width="14" height="38" rx="4" fill="#37474F"/>

          <!-- Torso -->
          <ellipse cx="110" cy="94" rx="40" ry="28" fill="url(#mz-elephant)"/>

          <!-- Elephant Head & Raised Trunk -->
          <circle cx="70" cy="78" r="22" fill="url(#mz-elephant)"/>
          <!-- Large Ear -->
          <ellipse cx="82" cy="78" rx="14" ry="18" fill="#455A64"/>
          <!-- Raised Trunk S-curve -->
          <path d="M 58,84 Q 45,95 44,75 Q 43,55 52,48 Q 58,45 54,54" fill="none" stroke="#455A64" stroke-width="8" stroke-linecap="round"/>
          
          <!-- Curved White Ivory Tusk -->
          <path d="M 58,88 Q 48,92 46,80" fill="none" stroke="#FFFDF6" stroke-width="3.5" stroke-linecap="round"/>

          <!-- Royal Ornamental Golden Headdress (Nettipattam) -->
          <polygon points="68,60 76,68 62,70" fill="url(#mz-gold)"/>
          <circle cx="68" cy="66" r="3" fill="#D32F2F"/>

          <!-- Embroidered Royal Saddle Cloth (Howdah Drape) -->
          <rect x="95" y="74" width="30" height="26" rx="3" fill="#7B2D26"/>
          <rect x="98" y="77" width="24" height="20" rx="2" fill="#F4C95D"/>
          <circle cx="110" cy="87" r="4" fill="#7B2D26"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 7. Railway Museum
 * Vintage steam locomotive with boiler, golden brass headlight, smokestack with steam, and rail track
 */
export function getRailwayMuseumModel() {
  return `
    <div class="place-3d-model" data-model="railway-museum">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rm-boiler" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#8E2D24"/>
              <stop offset="50%" stop-color="#5C1D18"/>
              <stop offset="100%" stop-color="#310D0A"/>
            </linearGradient>
            <linearGradient id="rm-iron" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#546E7A"/>
              <stop offset="100%" stop-color="#263238"/>
            </linearGradient>
          </defs>

          <!-- Railway Tracks & Wooden Sleepers -->
          <line x1="20" y1="144" x2="185" y2="144" stroke="#78909C" stroke-width="3"/>
          <line x1="20" y1="149" x2="185" y2="149" stroke="#78909C" stroke-width="2"/>
          <line x1="30" y1="141" x2="30" y2="152" stroke="#5D4037" stroke-width="3"/>
          <line x1="60" y1="141" x2="60" y2="152" stroke="#5D4037" stroke-width="3"/>
          <line x1="90" y1="141" x2="90" y2="152" stroke="#5D4037" stroke-width="3"/>
          <line x1="120" y1="141" x2="120" y2="152" stroke="#5D4037" stroke-width="3"/>
          <line x1="150" y1="141" x2="150" y2="152" stroke="#5D4037" stroke-width="3"/>
          <line x1="175" y1="141" x2="175" y2="152" stroke="#5D4037" stroke-width="3"/>

          <!-- Steam Puffs Rising -->
          <circle cx="58" cy="38" r="7" fill="#FFF8E1" opacity="0.8"/>
          <circle cx="50" cy="24" r="10" fill="#FFF8E1" opacity="0.6"/>
          <circle cx="40" cy="14" r="12" fill="#FFF8E1" opacity="0.4"/>

          <!-- Cowcatcher / Pilot at the Front -->
          <polygon points="34,136 22,142 34,142" fill="#C62828"/>
          <line x1="24" y1="140" x2="34" y2="136" stroke="#F4C95D" stroke-width="1.5"/>

          <!-- Cylindrical Locomotive Boiler -->
          <rect x="34" y="78" width="80" height="42" rx="6" fill="url(#rm-boiler)"/>
          
          <!-- Golden Brass Boiler Bands -->
          <line x1="50" y1="78" x2="50" y2="120" stroke="#F4C95D" stroke-width="2"/>
          <line x1="74" y1="78" x2="74" y2="120" stroke="#F4C95D" stroke-width="2"/>
          <line x1="98" y1="78" x2="98" y2="120" stroke="#F4C95D" stroke-width="2"/>

          <!-- Smokestack -->
          <polygon points="54,78 66,78 68,52 52,52" fill="url(#rm-iron)"/>
          <ellipse cx="60" cy="52" rx="9" ry="2" fill="#F4C95D"/>

          <!-- Steam Dome / Bell -->
          <path d="M 82,78 Q 88,64 94,78 Z" fill="#F4C95D"/>

          <!-- Golden Front Headlight -->
          <rect x="26" y="86" width="9" height="12" rx="1" fill="#F4C95D"/>
          <polygon points="18,84 26,88 26,96 18,100" fill="#FFF9C4" opacity="0.8"/>

          <!-- Driver's Cabin -->
          <rect x="112" y="62" width="46" height="58" rx="2" fill="url(#rm-boiler)"/>
          <polygon points="108,62 162,62 160,56 110,56" fill="#F4C95D"/>
          <!-- Cabin Windows -->
          <rect x="118" y="70" width="15" height="18" rx="2" fill="#FFF8E1" stroke="#F4C95D" stroke-width="1.5"/>
          <rect x="138" y="70" width="15" height="18" rx="2" fill="#FFF8E1" stroke="#F4C95D" stroke-width="1.5"/>

          <!-- Coal Tender behind Cab -->
          <rect x="158" y="85" width="22" height="35" rx="1" fill="#263238"/>
          <ellipse cx="169" cy="85" rx="9" ry="3" fill="#455A64"/>

          <!-- Spoke Driving Wheels & Crank Connecting Rod -->
          <circle cx="50" cy="130" r="13" fill="#263238" stroke="#F4C95D" stroke-width="2"/>
          <circle cx="50" cy="130" r="4" fill="#C62828"/>

          <circle cx="82" cy="130" r="13" fill="#263238" stroke="#F4C95D" stroke-width="2"/>
          <circle cx="82" cy="130" r="4" fill="#C62828"/>

          <circle cx="114" cy="130" r="13" fill="#263238" stroke="#F4C95D" stroke-width="2"/>
          <circle cx="114" cy="130" r="4" fill="#C62828"/>

          <circle cx="144" cy="133" r="10" fill="#263238" stroke="#F4C95D" stroke-width="1.5"/>
          <circle cx="168" cy="133" r="10" fill="#263238" stroke="#F4C95D" stroke-width="1.5"/>

          <!-- Connecting Drive Rod -->
          <line x1="50" y1="130" x2="114" y2="130" stroke="#ECEFF1" stroke-width="3" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 8. Lalitha Mahal Palace
 * Pure Italianate white Renaissance palace with monumental central cupola dome and colonnades
 */
export function getLalithaMahalPalaceModel() {
  return `
    <div class="place-3d-model" data-model="lalitha-mahal-palace">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="lm-white" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="100%" stop-color="#E2E8F0"/>
            </linearGradient>
            <linearGradient id="lm-dome" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="50%" stop-color="#EDF2F7"/>
              <stop offset="100%" stop-color="#CBD5E1"/>
            </linearGradient>
          </defs>

          <!-- Terraced Marble Plinth -->
          <polygon points="15,145 185,145 175,152 25,152" fill="#94A3B8"/>
          <rect x="22" y="137" width="156" height="8" rx="2" fill="#E2E8F0"/>

          <!-- Grand Sweeping Double Marble Staircase -->
          <polygon points="68,145 88,124 112,124 132,145" fill="#CBD5E1"/>
          <polygon points="82,145 92,124 108,124 118,145" fill="#FFFFFF"/>

          <!-- Symmetrical Two-Tier Wing Blocks -->
          <rect x="30" y="80" width="140" height="46" rx="2" fill="url(#lm-white)"/>
          
          <!-- Bilateral Wings Classical Colonnades -->
          <line x1="38" y1="80" x2="38" y2="124" stroke="#CBD5E1" stroke-width="3"/>
          <line x1="50" y1="80" x2="50" y2="124" stroke="#CBD5E1" stroke-width="3"/>
          <line x1="62" y1="80" x2="62" y2="124" stroke="#CBD5E1" stroke-width="3"/>
          
          <line x1="138" y1="80" x2="138" y2="124" stroke="#CBD5E1" stroke-width="3"/>
          <line x1="150" y1="80" x2="150" y2="124" stroke="#CBD5E1" stroke-width="3"/>
          <line x1="162" y1="80" x2="162" y2="124" stroke="#CBD5E1" stroke-width="3"/>

          <!-- Balustraded Rooftop Parapet -->
          <rect x="26" y="75" width="148" height="5" fill="#F1F5F9"/>
          <!-- Decorative Urns -->
          <circle cx="30" cy="74" r="2" fill="#F4C95D"/>
          <circle cx="62" cy="74" r="2" fill="#F4C95D"/>
          <circle cx="138" cy="74" r="2" fill="#F4C95D"/>
          <circle cx="170" cy="74" r="2" fill="#F4C95D"/>

          <!-- Monumental Central Drum Colonnade -->
          <rect x="75" y="48" width="50" height="28" fill="#F8FAFC"/>
          <line x1="82" y1="48" x2="82" y2="76" stroke="#94A3B8" stroke-width="2.5"/>
          <line x1="91" y1="48" x2="91" y2="76" stroke="#94A3B8" stroke-width="2.5"/>
          <line x1="100" y1="48" x2="100" y2="76" stroke="#94A3B8" stroke-width="2.5"/>
          <line x1="109" y1="48" x2="109" y2="76" stroke="#94A3B8" stroke-width="2.5"/>
          <line x1="118" y1="48" x2="118" y2="76" stroke="#94A3B8" stroke-width="2.5"/>

          <!-- Central Grand St. Paul's Style Cupola Dome -->
          <path d="M 72,48 Q 100,16 128,48 Z" fill="url(#lm-dome)"/>
          
          <!-- Dome Lantern & Golden Finial -->
          <rect x="96" y="14" width="8" height="6" fill="#FFFFFF"/>
          <line x1="100" y1="14" x2="100" y2="6" stroke="#F4C95D" stroke-width="2.5"/>
          <circle cx="100" cy="5" r="2.5" fill="#F4C95D"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 9. Chamundi Hills
 * Rising contoured hill with winding 1,008 steps, monolithic Nandi, and temple Gopuram tower
 */
export function getChamundiHillsModel() {
  return `
    <div class="place-3d-model" data-model="chamundi-hills">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="ch-hill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#4CAF50"/>
              <stop offset="50%" stop-color="#2E7D32"/>
              <stop offset="100%" stop-color="#1B5E20"/>
            </linearGradient>
            <linearGradient id="ch-gopuram" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#F4C95D"/>
              <stop offset="50%" stop-color="#D35400"/>
              <stop offset="100%" stop-color="#7B2D26"/>
            </linearGradient>
          </defs>

          <!-- Rising Mountain Silhouette -->
          <path d="M 10,146 Q 50,130 90,95 Q 125,65 145,50 Q 170,95 190,146 Z" fill="url(#ch-hill)"/>
          <path d="M 15,146 Q 60,115 110,90 Q 140,80 185,146 Z" fill="#1B5E20" opacity="0.3"/>

          <!-- Winding 1,008 Steps Trail -->
          <path d="M 35,146 Q 50,132 45,120 Q 40,110 65,102 Q 85,95 80,84 Q 85,74 130,52" fill="none" stroke="#FFF8E1" stroke-width="3" stroke-dasharray="4,3"/>

          <!-- Monolithic Black Nandi Bull on Plateau (halfway) -->
          <ellipse cx="62" cy="100" rx="9" ry="5" fill="#212121"/>
          <circle cx="56" cy="97" r="4" fill="#212121"/>
          <!-- Golden Horns & Bell Garland -->
          <line x1="55" y1="94" x2="53" y2="91" stroke="#F4C95D" stroke-width="1.2"/>
          <line x1="57" y1="94" x2="57" y2="90" stroke="#F4C95D" stroke-width="1.2"/>
          <circle cx="59" cy="99" r="1.5" fill="#F4C95D"/>

          <!-- Seven-Tiered Temple Rajagopuram at Summit -->
          <!-- Tier 1 Base -->
          <rect x="122" y="44" width="34" height="8" rx="1" fill="#7B2D26"/>
          <!-- Tier 2 -->
          <rect x="124" y="38" width="30" height="6" fill="#8E3A24"/>
          <!-- Tier 3 -->
          <rect x="127" y="33" width="24" height="5" fill="#A84824"/>
          <!-- Tier 4 -->
          <rect x="130" y="28" width="18" height="5" fill="#C25A24"/>
          <!-- Tier 5 -->
          <rect x="133" y="23" width="12" height="5" fill="#DC6C24"/>
          <!-- Barrel Roof Crown -->
          <polygon points="131,23 147,23 143,18 135,18" fill="url(#ch-gopuram)"/>
          
          <!-- Golden Kalashas (Finials) on Top -->
          <circle cx="136" cy="16" r="1.5" fill="#FFE082"/>
          <circle cx="139" cy="15" r="1.5" fill="#FFE082"/>
          <circle cx="142" cy="16" r="1.5" fill="#FFE082"/>

          <!-- Temple Gateway Portal -->
          <path d="M 134,52 V 46 Q 139,43 144,46 V 52 Z" fill="#FFE082"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * 10. Brindavan Gardens
 * Three terraced garden levels with cascading waterfalls, KRS dam wall, and dancing musical fountains
 */
export function getBrindavanGardensModel() {
  return `
    <div class="place-3d-model" data-model="brindavan-gardens">
      <div class="model-stage">
        <svg class="model-svg" viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="bg-fountain" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#00BCD4"/>
              <stop offset="50%" stop-color="#4DD0E1"/>
              <stop offset="100%" stop-color="#FFFFFF"/>
            </linearGradient>
            <linearGradient id="bg-terrace" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#81C784"/>
              <stop offset="100%" stop-color="#388E3C"/>
            </linearGradient>
          </defs>

          <!-- Background: KRS Dam Masonry Wall with Sluice Arches -->
          <rect x="25" y="30" width="150" height="22" rx="2" fill="#78909C"/>
          <line x1="25" y1="38" x2="175" y2="38" stroke="#ECEFF1" stroke-width="1.5"/>
          <!-- Sluice Gate Openings -->
          <circle cx="45" cy="44" r="3" fill="#37474F"/>
          <circle cx="65" cy="44" r="3" fill="#37474F"/>
          <circle cx="85" cy="44" r="3" fill="#37474F"/>
          <circle cx="100" cy="44" r="3" fill="#37474F"/>
          <circle cx="115" cy="44" r="3" fill="#37474F"/>
          <circle cx="135" cy="44" r="3" fill="#37474F"/>
          <circle cx="155" cy="44" r="3" fill="#37474F"/>

          <!-- Top Terrace 1 -->
          <polygon points="30,52 170,52 165,72 35,72" fill="url(#bg-terrace)"/>
          <rect x="35" y="70" width="130" height="5" fill="#DDD4C4"/>

          <!-- Middle Terrace 2 -->
          <polygon points="25,75 175,75 170,102 30,102" fill="url(#bg-terrace)"/>
          <rect x="30" y="100" width="140" height="5" fill="#C5BAA5"/>

          <!-- Bottom Terrace 3 (Main Fountain Basin) -->
          <polygon points="18,105 182,105 174,142 26,142" fill="#2E7D32"/>
          
          <!-- Central Cascading Waterway -->
          <polygon points="86,52 114,52 118,105 82,105" fill="#4DD0E1" opacity="0.85"/>
          <line x1="84" y1="72" x2="116" y2="72" stroke="#FFFFFF" stroke-width="2"/>
          <line x1="82" y1="102" x2="118" y2="102" stroke="#FFFFFF" stroke-width="2.5"/>

          <!-- Fountain Pool Basin -->
          <ellipse cx="100" cy="126" rx="42" ry="12" fill="#00838F"/>
          <ellipse cx="100" cy="125" rx="38" ry="10" fill="#26C6DA"/>

          <!-- Symmetrical Manicured Miniature Cypress Trees -->
          <polygon points="48,70 52,60 56,70" fill="#1B5E20"/>
          <polygon points="144,70 148,60 152,70" fill="#1B5E20"/>
          <polygon points="42,98 47,84 52,98" fill="#1B5E20"/>
          <polygon points="148,98 153,84 158,98" fill="#1B5E20"/>

          <!-- Spectacular Dancing Musical Fountain Jets -->
          <!-- Center Vertical Geyser Jet -->
          <path d="M 100,125 Q 98,80 100,68 Q 102,80 100,125" fill="url(#bg-fountain)"/>
          
          <!-- Left Arched Jet -->
          <path d="M 100,124 Q 78,92 76,118" fill="none" stroke="#E0F7FA" stroke-width="2" stroke-linecap="round"/>
          <path d="M 100,124 Q 68,98 64,124" fill="none" stroke="#80DEEA" stroke-width="1.8" stroke-linecap="round"/>

          <!-- Right Arched Jet -->
          <path d="M 100,124 Q 122,92 124,118" fill="none" stroke="#E0F7FA" stroke-width="2" stroke-linecap="round"/>
          <path d="M 100,124 Q 132,98 136,124" fill="none" stroke="#80DEEA" stroke-width="1.8" stroke-linecap="round"/>

          <!-- Illuminated Golden Fountain Droplets -->
          <circle cx="100" cy="66" r="2.5" fill="#FFE082"/>
          <circle cx="76" cy="116" r="1.5" fill="#F4C95D"/>
          <circle cx="124" cy="116" r="1.5" fill="#F4C95D"/>
        </svg>
      </div>
    </div>
  `;
}

/**
 * Registry mapping place IDs to their respective 3D model generator
 */
export const modelRegistry = {
  'mysore-palace': getMysorePalaceModel,
  'jaganmohan-palace': getJaganmohanPalaceModel,
  'st-philomenas-church': getStPhilomenasChurchModel,
  'devaraja-market': getDevarajaMarketModel,
  'karanji-lake': getKaranjiLakeModel,
  'mysore-zoo': getMysoreZooModel,
  'railway-museum': getRailwayMuseumModel,
  'lalitha-mahal-palace': getLalithaMahalPalaceModel,
  'chamundi-hills': getChamundiHillsModel,
  'brindavan-gardens': getBrindavanGardensModel
};

/**
 * Returns the HTML string for any given place ID
 */
export function getModelForPlace(placeId) {
  const generator = modelRegistry[placeId];
  if (typeof generator === 'function') {
    return generator();
  }
  // Fallback to Mysore Palace model if id is unknown
  return getMysorePalaceModel();
}
