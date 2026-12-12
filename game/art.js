// art.js — every picture in the game is inline SVG drawn here: the
// Wickkeeper with his brass lantern, 14 distinct foe silhouettes, card
// motifs, room icons and the flooded-mine backdrop. No image files.
(function () {
  var ED = globalThis.ED = globalThis.ED || {};

  // The hero: dented helmet, long coat, one hand holding the lantern high.
  // Wick 0-3 swells the lantern glow — priming is visible on the body.
  ED.drawWickkeeper = function drawWickkeeper(wick) {
    var glow = 26 + wick * 16, core = 7 + wick * 2;
    return '<svg viewBox="0 0 200 260" class="hero-svg" aria-label="The Wickkeeper">' +
      '<ellipse cx="150" cy="96" rx="' + glow + '" ry="' + glow + '" fill="#ffbd59" opacity="0.20"/>' +
      '<ellipse cx="150" cy="96" rx="' + (glow * 0.55) + '" ry="' + (glow * 0.55) + '" fill="#ffbd59" opacity="0.28"/>' +
      // legs and boots, standing in black water
      '<path d="M74 196 L70 244 L88 244 L92 204 Z" fill="#232a33"/>' +
      '<path d="M104 196 L108 244 L126 244 L120 204 Z" fill="#1b212a"/>' +
      '<rect x="64" y="240" width="30" height="10" rx="3" fill="#0d1117"/>' +
      '<rect x="104" y="240" width="30" height="10" rx="3" fill="#0d1117"/>' +
      // long coat
      '<path d="M62 92 Q58 160 66 208 L132 208 Q140 150 132 92 Q97 76 62 92 Z" fill="#2e3a42"/>' +
      '<path d="M62 92 Q58 160 66 208 L84 208 Q78 140 82 86 Q70 88 62 92 Z" fill="#3a4a52"/>' +
      '<rect x="64" y="148" width="68" height="9" fill="#171d24"/>' +
      '<rect x="92" y="146" width="13" height="13" fill="#c89443"/>' +
      // scarf and face in shadow
      '<circle cx="97" cy="66" r="21" fill="#c9a07a"/>' +
      '<path d="M76 70 Q97 92 118 70 L118 84 Q97 100 76 84 Z" fill="#7a3b2e"/>' +
      '<circle cx="90" cy="64" r="2.6" fill="#14181d"/><circle cx="105" cy="64" r="2.6" fill="#14181d"/>' +
      // dented helmet with a small lamp
      '<path d="M70 58 Q72 30 97 28 Q122 30 124 58 L130 58 Q130 66 122 66 L72 66 Q64 66 64 58 Z" fill="#8a6a34"/>' +
      '<path d="M78 40 Q88 32 100 33" stroke="#e8c37a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="97" cy="46" r="5" fill="#ffe9b0"/><circle cx="97" cy="46" r="9" fill="#ffbd59" opacity="0.35"/>' +
      // left arm down, right arm raised with the lantern
      '<path d="M64 96 Q44 130 48 168 L62 172 Q62 132 74 104 Z" fill="#26313a"/>' +
      '<path d="M128 96 Q150 84 152 64 L164 68 Q162 96 138 112 Z" fill="#26313a"/>' +
      '<circle cx="158" cy="64" r="7" fill="#c9a07a"/>' +
      // brass lantern
      '<path d="M158 64 L158 74" stroke="#c89443" stroke-width="3"/>' +
      '<path d="M142 78 L174 78 L168 118 L148 118 Z" fill="#3a2c14" stroke="#c89443" stroke-width="3"/>' +
      '<path d="M148 84 L168 84 L164 112 L152 112 Z" fill="#ffdf9e"/>' +
      '<circle cx="158" cy="98" r="' + core + '" fill="#fff6d8"/>' +
      '<path d="M142 78 L158 68 L174 78" fill="none" stroke="#c89443" stroke-width="3"/>' +
      '<rect x="146" y="118" width="24" height="6" fill="#c89443"/>' +
      '</svg>';
  };

  function eyes(x1, x2, y, color) {
    return '<circle cx="' + x1 + '" cy="' + y + '" r="4" fill="' + (color || '#ffb347') + '"/>' +
           '<circle cx="' + x2 + '" cy="' + y + '" r="4" fill="' + (color || '#ffb347') + '"/>';
  }

  // One silhouette per foe — shape first, so it reads at thumbnail size.
  ED.drawEnemy = function drawEnemy(foe) {
    var b = '';
    switch (foe.art) {
      case 'mite': // low many-legged crawler with a lamp-eye cluster
        b = '<ellipse cx="100" cy="150" rx="62" ry="40" fill="#2c2f26"/>' +
          '<path d="M45 175 L22 205 M70 185 L58 212 M130 185 L142 212 M155 175 L178 205" stroke="#1d2019" stroke-width="9" stroke-linecap="round"/>' +
          '<path d="M55 128 Q100 100 145 128" stroke="#4a4d3a" stroke-width="7" fill="none"/>' +
          eyes(82, 118, 140, '#d8ff7a') + '<circle cx="100" cy="128" r="5" fill="#d8ff7a"/>' +
          '<path d="M78 168 L90 180 L100 168 L112 180 L124 168" stroke="#cfd6c2" stroke-width="5" fill="none"/>';
        break;
      case 'rat': // long body, bare tail, big ears
        b = '<path d="M30 190 Q6 150 34 118" stroke="#8a6a5e" stroke-width="7" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="105" cy="158" rx="66" ry="38" fill="#33302c"/>' +
          '<circle cx="152" cy="128" r="17" fill="#3d3a35"/><circle cx="128" cy="118" r="13" fill="#3d3a35"/>' +
          '<circle cx="152" cy="128" r="8" fill="#7a5a52"/><circle cx="128" cy="118" r="6" fill="#7a5a52"/>' +
          '<path d="M140 140 L186 158 L142 172 Z" fill="#45413b"/>' + eyes(150, 166, 148, '#ff6b5e') +
          '<path d="M176 160 L172 176 L164 162" fill="#e8e2d2"/>' +
          '<path d="M70 190 L66 210 M130 190 L134 210" stroke="#26241f" stroke-width="9" stroke-linecap="round"/>';
        break;
      case 'warden': // asymmetric riveted plate torso, hammer, chain
        b = '<path d="M58 78 L128 66 L142 190 L66 196 Z" fill="#4c4238"/>' +
          '<path d="M58 78 L96 72 L100 193 L66 196 Z" fill="#5d5044"/>' +
          '<circle cx="76" cy="96" r="5" fill="#c89443"/><circle cx="122" cy="92" r="5" fill="#c89443"/><circle cx="100" cy="160" r="5" fill="#c89443"/>' +
          '<path d="M70 52 Q100 34 128 52 L126 76 L72 76 Z" fill="#3a332b"/>' +
          '<rect x="80" y="58" width="38" height="7" fill="#0d0f12"/>' + eyes(90, 110, 61, '#ff8c42') +
          '<path d="M140 92 Q172 110 170 148" stroke="#6e6252" stroke-width="11" fill="none" stroke-linecap="round"/>' +
          '<rect x="158" y="140" width="14" height="52" fill="#5a4632" transform="rotate(14 165 166)"/>' +
          '<rect x="140" y="128" width="42" height="24" rx="4" fill="#6e6252" transform="rotate(14 161 140)"/>' +
          '<path d="M56 100 Q34 140 44 176" stroke="#3a332b" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<path d="M76 196 L72 216 M124 194 L130 216" stroke="#2c2620" stroke-width="13" stroke-linecap="round"/>';
        break;
      case 'miner': // hunched drowned miner, pick raised, lamp dead
        b = '<path d="M66 96 Q60 160 70 202 L128 202 Q136 150 126 96 Q96 82 66 96 Z" fill="#2a3436"/>' +
          '<circle cx="96" cy="74" r="19" fill="#7d8b84"/>' +
          '<path d="M72 66 Q74 44 96 42 Q118 44 120 66 L126 66 Q126 73 118 73 L74 73 Q66 73 66 66 Z" fill="#4d4436"/>' +
          '<circle cx="96" cy="56" r="5" fill="#39424a"/>' + eyes(88, 104, 74, '#9fe8ff') +
          '<path d="M124 104 Q152 88 158 58" stroke="#232c2e" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<path d="M128 44 Q160 30 184 52 Q158 46 140 62 Z" fill="#7d7466"/>' +
          '<rect x="150" y="44" width="8" height="44" fill="#5a4632" transform="rotate(24 154 66)"/>' +
          '<path d="M68 108 Q46 140 52 176" stroke="#232c2e" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<path d="M80 202 L76 220 M114 202 L118 220" stroke="#1c2426" stroke-width="12" stroke-linecap="round"/>';
        break;
      case 'bat': // wide soot wings, hanging body
        b = '<path d="M96 92 Q40 40 8 66 Q30 92 22 122 Q52 104 70 128 Q84 106 96 118 Z" fill="#26222e"/>' +
          '<path d="M104 92 Q160 40 192 66 Q170 92 178 122 Q148 104 130 128 Q116 106 104 118 Z" fill="#2e2938"/>' +
          '<ellipse cx="100" cy="130" rx="26" ry="42" fill="#37304a"/>' +
          '<path d="M84 94 L78 66 L96 84 M116 94 L122 66 L104 84" fill="#37304a"/>' +
          eyes(90, 110, 112, '#ff5e7a') +
          '<path d="M88 130 L94 144 L100 130 L106 144 L112 130" stroke="#e8e2f2" stroke-width="4" fill="none"/>' +
          '<path d="M88 170 L84 192 M112 170 L116 192" stroke="#26222e" stroke-width="7" stroke-linecap="round"/>';
        break;
      case 'leech': // segmented pump-hose leech with a ring mouth
        b = '<path d="M52 208 Q40 120 84 84 Q128 48 150 84 Q168 116 140 140" fill="none" stroke="#4a2e35" stroke-width="34" stroke-linecap="round"/>' +
          '<path d="M52 208 Q40 120 84 84 Q128 48 150 84" fill="none" stroke="#5d3a42" stroke-width="20" stroke-linecap="round"/>' +
          '<circle cx="148" cy="92" r="24" fill="#6e4450"/>' +
          '<circle cx="148" cy="92" r="13" fill="#2a141a"/>' +
          '<path d="M138 84 L144 94 L150 82 L156 94 L160 84" stroke="#e8d8ce" stroke-width="4" fill="none"/>' +
          eyes(132, 164, 66, '#ff8c9e') +
          '<path d="M60 168 Q76 176 92 168 M66 128 Q82 136 98 126" stroke="#33202a" stroke-width="6" fill="none"/>';
        break;
      case 'diver': // chain-wrapped diver with harpoon
        b = '<path d="M64 92 Q58 156 68 200 L130 200 Q138 148 130 92 Q97 78 64 92 Z" fill="#33424a"/>' +
          '<circle cx="97" cy="64" r="27" fill="#8a6a34"/>' +
          '<circle cx="97" cy="64" r="18" fill="#12262e"/>' + eyes(89, 105, 62, '#9fe8ff') +
          '<path d="M60 118 Q97 134 134 116 M62 152 Q97 168 132 150" stroke="#6e6252" stroke-width="7" fill="none"/>' +
          '<path d="M128 100 Q156 92 166 66" stroke="#2a363e" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<path d="M166 30 L172 96" stroke="#7d7466" stroke-width="6"/><path d="M158 30 L166 12 L176 30 Z" fill="#a89a82"/>' +
          '<path d="M66 104 Q44 138 50 174" stroke="#2a363e" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<rect x="70" y="200" width="22" height="16" fill="#4c4238"/><rect x="104" y="200" width="22" height="16" fill="#4c4238"/>';
        break;
      case 'eel': // coiled slag eel, glowing cracks
        b = '<path d="M36 206 Q30 160 78 152 Q140 142 150 104 Q158 66 116 52" fill="none" stroke="#3d3430" stroke-width="30" stroke-linecap="round"/>' +
          '<path d="M48 196 Q52 168 88 162 M96 150 Q132 142 140 112" stroke="#ff8c42" stroke-width="5" fill="none"/>' +
          '<path d="M92 52 Q128 30 158 54 L132 74 Q106 78 92 52 Z" fill="#4a3f38"/>' +
          '<path d="M132 66 L150 58 L138 76 Z" fill="#e8d8ce"/>' + eyes(122, 142, 54, '#ffd23e') +
          '<path d="M70 138 Q58 112 74 92" stroke="#5d5044" stroke-width="8" fill="none" stroke-linecap="round"/>';
        break;
      case 'belldiver': // elite: great round bell helmet, cracked glass, hose
        b = '<path d="M58 116 Q52 172 64 206 L136 206 Q146 168 140 116 Q99 102 58 116 Z" fill="#3d4a42"/>' +
          '<circle cx="99" cy="72" r="44" fill="#a87c3a"/>' +
          '<circle cx="99" cy="72" r="44" fill="none" stroke="#c89443" stroke-width="6"/>' +
          '<circle cx="99" cy="72" r="30" fill="#0f222b"/>' +
          '<path d="M84 50 L98 70 L88 88 M98 70 L116 62" stroke="#9fe8ff" stroke-width="3" fill="none" opacity="0.8"/>' +
          eyes(88, 110, 74, '#ffd23e') +
          '<path d="M140 60 Q178 76 172 130 Q168 168 186 196" fill="none" stroke="#5d5044" stroke-width="10" stroke-linecap="round"/>' +
          '<circle cx="70" cy="140" r="6" fill="#c89443"/><circle cx="128" cy="140" r="6" fill="#c89443"/>' +
          '<rect x="64" y="206" width="26" height="14" fill="#2c2620"/><rect x="108" y="206" width="26" height="14" fill="#2c2620"/>';
        break;
      case 'widow': // elite: boiler body, skirt of iron, steam arms
        b = '<path d="M52 206 L70 118 L128 118 L148 206 Z" fill="#463a34"/>' +
          '<path d="M52 206 L70 118 L86 118 L78 206 Z" fill="#584a42"/>' +
          '<ellipse cx="99" cy="92" rx="42" ry="36" fill="#5d4a3a"/>' +
          '<circle cx="99" cy="92" r="17" fill="#1c1410"/>' +
          '<circle cx="99" cy="92" r="17" fill="none" stroke="#c89443" stroke-width="5"/>' +
          '<path d="M99 92 L108 80" stroke="#ff6b5e" stroke-width="4" stroke-linecap="round"/>' +
          eyes(84, 114, 58, '#ffb347') +
          '<rect x="88" y="22" width="22" height="26" fill="#3a2f28"/>' +
          '<path d="M92 20 Q84 6 96 2 M106 20 Q100 8 112 4" stroke="#cfd8dc" stroke-width="5" fill="none" opacity="0.7"/>' +
          '<path d="M58 128 Q28 140 24 176 M140 128 Q170 140 174 176" stroke="#3a2f28" stroke-width="13" fill="none" stroke-linecap="round"/>' +
          '<circle cx="76" cy="168" r="5" fill="#c89443"/><circle cx="99" cy="178" r="5" fill="#c89443"/><circle cx="122" cy="168" r="5" fill="#c89443"/>';
        break;
      case 'husk': // oil-soaked husk: slumped coat, dripping arms, slick sheen
        b = '<path d="M62 92 Q54 156 66 204 L132 204 Q142 148 130 92 Q96 78 62 92 Z" fill="#2e2a1e"/>' +
          '<path d="M62 92 Q54 156 66 204 L84 204 Q78 140 84 86 Q70 88 62 92 Z" fill="#453d28"/>' +
          '<circle cx="96" cy="70" r="20" fill="#3a3424"/>' +
          '<path d="M76 64 Q96 48 116 64 L112 78 Q96 68 80 78 Z" fill="#1e1a12"/>' +
          eyes(88, 104, 72, '#ffd23e') +
          '<path d="M84 88 Q82 104 86 116 M108 88 Q110 106 106 120" stroke="#14110a" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<path d="M64 104 Q40 140 46 186 M128 104 Q152 140 146 186" stroke="#26221a" stroke-width="13" fill="none" stroke-linecap="round"/>' +
          '<circle cx="46" cy="194" r="6" fill="#14110a"/><circle cx="146" cy="194" r="6" fill="#14110a"/>' +
          '<path d="M78 130 Q96 140 114 130" stroke="#6e5c2e" stroke-width="5" fill="none" opacity="0.8"/>';
        break;
      case 'dredger': // chain dredger: iron lump body, anchor swung on a chain
        b = '<path d="M52 210 Q44 140 74 112 L126 112 Q156 140 148 210 Z" fill="#33383e"/>' +
          '<path d="M52 210 Q44 140 74 112 L92 112 Q76 160 80 210 Z" fill="#454c54"/>' +
          '<circle cx="100" cy="88" r="24" fill="#2c3138"/>' +
          '<path d="M76 84 Q100 66 124 84 L120 98 Q100 86 80 98 Z" fill="#1e2228"/>' +
          eyes(90, 110, 90, '#ff8c42') +
          '<path d="M60 140 Q100 158 140 138 M58 176 Q100 194 142 174" stroke="#6e6252" stroke-width="8" fill="none"/>' +
          '<path d="M138 120 Q168 104 172 72" stroke="#262b31" stroke-width="13" fill="none" stroke-linecap="round"/>' +
          '<path d="M172 72 L172 34" stroke="#8a7a5e" stroke-width="6" stroke-dasharray="7 5"/>' +
          '<path d="M172 34 L172 66 M150 48 Q152 72 172 66 Q192 72 194 48 M150 48 L142 62 M194 48 L202 62" stroke="#a89a82" stroke-width="8" fill="none" stroke-linecap="round"/>' +
          '<circle cx="172" cy="30" r="8" fill="none" stroke="#a89a82" stroke-width="6"/>' +
          '<path d="M62 128 Q38 156 44 192" stroke="#262b31" stroke-width="13" fill="none" stroke-linecap="round"/>';
        break;
      case 'scavenger': // crown scavenger: hunched looter, stolen crown, sack
        b = '<path d="M64 104 Q56 162 68 206 L128 206 Q138 154 128 104 Q96 90 64 104 Z" fill="#3a2f3e"/>' +
          '<circle cx="96" cy="82" r="20" fill="#8a7a6a"/>' +
          '<path d="M72 66 L76 40 L90 56 L98 34 L106 56 L120 40 L122 66Z" fill="#c89443"/>' +
          '<circle cx="98" cy="52" r="5" fill="#ff5e3e"/>' +
          eyes(88, 104, 84, '#c9b8e8') +
          '<path d="M126 116 Q156 128 154 162 Q152 190 128 192 Q108 190 110 160 Q112 130 126 116Z" fill="#5d4a2e"/>' +
          '<path d="M118 132 Q132 124 144 134" stroke="#c89443" stroke-width="5" fill="none"/>' +
          '<circle cx="132" cy="152" r="7" fill="#ffd23e"/><circle cx="122" cy="168" r="6" fill="#ffd23e"/>' +
          '<path d="M66 116 Q42 146 48 184" stroke="#2e2533" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<path d="M80 206 L76 222 M114 206 L118 222" stroke="#241d2a" stroke-width="12" stroke-linecap="round"/>';
        break;
      case 'choir': // blackwater choir: three hooded heads, one robe, hymn glow
        b = '<path d="M40 212 Q46 130 100 118 Q154 130 160 212 Z" fill="#22303a"/>' +
          '<path d="M40 212 Q46 130 100 118 L100 212Z" fill="#2c3e4a"/>' +
          '<circle cx="62" cy="96" r="19" fill="#31424e"/><circle cx="138" cy="96" r="19" fill="#31424e"/>' +
          '<circle cx="100" cy="78" r="23" fill="#3a4c5a"/>' +
          '<path d="M44 92 Q62 72 80 92 L74 104 Q62 94 50 104Z M120 92 Q138 72 156 92 L150 104 Q138 94 126 104Z" fill="#1a262e"/>' +
          '<path d="M78 72 Q100 50 122 72 L114 86 Q100 74 86 86Z" fill="#1a262e"/>' +
          eyes(55, 69, 98, '#9fe8ff') + eyes(131, 145, 98, '#9fe8ff') + eyes(91, 109, 80, '#ffe9b0') +
          '<ellipse cx="100" cy="96" rx="7" ry="10" fill="#0d141a"/>' +
          '<path d="M70 150 Q100 164 130 150 M64 182 Q100 196 136 182" stroke="#5ee6e6" stroke-width="4" fill="none" opacity="0.55"/>';
        break;
      case 'undertaker': // elite: tall iron undertaker, coffin-lid shield, shovel
        b = '<path d="M64 92 Q58 158 68 208 L130 208 Q138 152 128 92 Q96 78 64 92 Z" fill="#26262c"/>' +
          '<circle cx="96" cy="68" r="20" fill="#9aa0a4"/>' +
          '<rect x="66" y="34" width="60" height="10" rx="4" fill="#141418"/>' +
          '<rect x="78" y="6" width="36" height="32" rx="4" fill="#1c1c22"/>' +
          eyes(88, 104, 68, '#e8f6ff') +
          '<path d="M84 84 Q96 90 108 84" stroke="#3a3a42" stroke-width="5" fill="none"/>' +
          '<path d="M30 96 L66 84 L70 196 L38 208 Q28 150 30 96Z" fill="#4c4238" stroke="#6e6252" stroke-width="4"/>' +
          '<path d="M48 104 L52 188" stroke="#c89443" stroke-width="5"/>' +
          '<path d="M128 102 Q156 92 164 62" stroke="#1e1e24" stroke-width="12" fill="none" stroke-linecap="round"/>' +
          '<rect x="158" y="30" width="9" height="46" fill="#5a4632" transform="rotate(16 162 53)"/>' +
          '<path d="M148 16 L182 24 L176 48 L146 40Z" fill="#7d8b94"/>' +
          '<path d="M80 208 L76 224 M114 208 L118 224" stroke="#141418" stroke-width="12" stroke-linecap="round"/>';
        break;
      case 'bellwarden': // boss: hanging bell body, great clapper arm, rope
        b = '<path d="M100 8 L100 34" stroke="#8a7a5e" stroke-width="7" stroke-dasharray="8 6"/>' +
          '<path d="M58 150 Q56 74 100 40 Q144 74 142 150 L156 172 L44 172Z" fill="#8a6a34"/>' +
          '<path d="M58 150 Q56 74 100 40 L100 172 L44 172Z" fill="#a87c3a"/>' +
          '<path d="M52 132 Q100 146 148 132" stroke="#5d4420" stroke-width="7" fill="none"/>' +
          '<circle cx="100" cy="34" r="12" fill="none" stroke="#c89443" stroke-width="7"/>' +
          '<path d="M78 92 Q100 78 122 92 L116 108 Q100 98 84 108Z" fill="#2c1e08"/>' +
          eyes(88, 112, 96, '#ffe9b0') +
          '<path d="M84 124 Q100 134 116 124" stroke="#2c1e08" stroke-width="6" fill="none"/>' +
          '<path d="M142 128 Q174 140 178 178" stroke="#6e5226" stroke-width="13" fill="none" stroke-linecap="round"/>' +
          '<circle cx="178" cy="192" r="17" fill="#4c4238"/><circle cx="178" cy="192" r="17" fill="none" stroke="#c89443" stroke-width="5"/>' +
          '<path d="M58 128 Q32 146 36 182" stroke="#6e5226" stroke-width="13" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="100" cy="196" rx="34" ry="12" fill="#2c1e08"/>' +
          '<circle cx="100" cy="192" r="13" fill="#3a2c14"/>';
        break;
      case 'king': // boss: crown of 5 broken mine lamps, coal shoulders, lit ribs
        var phase2 = foe.phase === 2;
        var crown = '';
        for (var i = 0; i < 5; i++) {
          var x = 52 + i * 24, h = [26, 40, 48, 40, 26][i];
          crown += '<path d="M' + x + ' 62 L' + (x + 8) + ' ' + (62 - h) + ' L' + (x + 16) + ' 62 Z" fill="#241d16"/>' +
            '<circle cx="' + (x + 8) + '" cy="' + (58 - h) + '" r="4" fill="' + (phase2 ? '#ff5e3e' : '#ffbd59') + '"/>';
        }
        b = '<path d="M30 210 Q36 130 66 104 L134 104 Q164 130 170 210 Z" fill="#1e1a20"/>' +
          '<path d="M40 118 Q18 96 30 66 Q52 82 62 104 Z" fill="#2c262e"/>' +
          '<path d="M160 118 Q182 96 170 66 Q148 82 138 104 Z" fill="#2c262e"/>' +
          '<ellipse cx="100" cy="82" rx="34" ry="30" fill="#2c262e"/>' + crown +
          eyes(86, 114, 82, phase2 ? '#ff3e2e' : '#ffb347') +
          '<path d="M82 102 Q100 112 118 102" stroke="#0d0b10" stroke-width="6" fill="none"/>' +
          '<path d="M72 132 Q100 144 128 132 M70 156 Q100 168 130 156 M72 180 Q100 192 128 180" stroke="' +
            (phase2 ? '#ff7a3e' : '#c8642e') + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          '<path d="M44 150 Q24 176 34 204 M156 150 Q176 176 166 204" stroke="#3a323e" stroke-width="11" fill="none" stroke-linecap="round"/>' +
          (phase2 ? '<path d="M60 120 L84 150 L70 186 M140 118 L118 148 L132 184" stroke="#ff5e3e" stroke-width="4" fill="none"/>' : '');
        break;
      default:
        b = '<ellipse cx="100" cy="150" rx="55" ry="60" fill="#333"/>' + eyes(84, 116, 130);
    }
    return '<svg viewBox="0 0 200 230" class="foe-svg" aria-label="' + foe.name + '">' + b + '</svg>';
  };

  // Card art motifs: one bold glyph per card family.
  ED.cardMotif = function cardMotif(art) {
    var g = {
      pick: '<path d="M14 44 Q48 8 84 40 Q52 30 38 52 Z" fill="#a89a82"/><rect x="42" y="34" width="8" height="34" fill="#7a5a38" transform="rotate(18 46 50)"/>',
      flame: '<path d="M48 6 Q66 30 60 48 Q78 40 76 58 Q72 78 48 78 Q24 78 20 56 Q18 38 34 28 Q32 44 42 48 Q38 24 48 6 Z" fill="#ff8c42"/><path d="M48 38 Q58 52 52 64 Q44 74 36 62 Q34 48 48 38Z" fill="#ffd23e"/>',
      rivet: '<circle cx="48" cy="42" r="17" fill="#a89a82"/><circle cx="48" cy="42" r="7" fill="#5d5044"/><path d="M20 20 L34 32 M76 20 L62 32 M20 64 L34 52 M76 64 L62 52" stroke="#c89443" stroke-width="5" stroke-linecap="round"/>',
      hook: '<path d="M58 8 L58 48 Q58 72 38 72 Q20 72 20 54" fill="none" stroke="#a89a82" stroke-width="8" stroke-linecap="round"/><path d="M58 8 L72 22" stroke="#c89443" stroke-width="6" stroke-linecap="round"/>',
      lantern: '<path d="M32 22 L64 22 L58 66 L38 66 Z" fill="#3a2c14" stroke="#c89443" stroke-width="4"/><circle cx="48" cy="44" r="11" fill="#ffe9b0"/><path d="M32 22 L48 10 L64 22" fill="none" stroke="#c89443" stroke-width="4"/><rect x="36" y="66" width="24" height="6" fill="#c89443"/>',
      fan: '<path d="M20 70 Q14 30 48 14 Q82 30 76 70 Q62 52 48 70 Q34 52 20 70Z" fill="#ff8c42"/><path d="M48 70 L48 26 M32 64 L28 34 M64 64 L68 34" stroke="#a83e1e" stroke-width="4"/>',
      blast: '<path d="M48 6 L56 30 L80 18 L66 40 L90 44 L66 54 L80 76 L54 62 L48 86 L40 62 L16 76 L30 54 L6 44 L30 40 L16 18 L40 30 Z" fill="#ffd23e"/>',
      crack: '<path d="M48 6 L40 34 L58 44 L42 62 L54 80" fill="none" stroke="#ffd23e" stroke-width="7" stroke-linejoin="round"/><path d="M42 44 L22 38 M50 54 L72 62" stroke="#ff8c42" stroke-width="5"/>',
      shield: '<path d="M48 8 L78 18 L78 44 Q78 70 48 84 Q18 70 18 44 L18 18 Z" fill="#3e6e7e" stroke="#9fe8ff" stroke-width="4"/><path d="M48 16 L48 76" stroke="#9fe8ff" stroke-width="4"/>',
      sun: '<circle cx="48" cy="44" r="17" fill="#ffe9b0"/><path d="M48 8 L48 20 M48 68 L48 80 M12 44 L24 44 M72 44 L84 44 M24 20 L32 28 M64 60 L72 68 M72 20 L64 28 M32 60 L24 68" stroke="#ffbd59" stroke-width="6" stroke-linecap="round"/>',
      flask: '<path d="M40 12 L56 12 L56 30 L70 62 Q72 78 54 78 L42 78 Q24 78 26 62 L40 30 Z" fill="#7a3b1e" stroke="#c89443" stroke-width="4"/><path d="M32 54 Q48 46 64 54 L68 66 Q48 74 28 66Z" fill="#ff8c42"/>',
      twig: '<path d="M24 76 Q44 44 74 16" stroke="#7a5a38" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M44 52 L30 44 M58 36 L46 26" stroke="#7a5a38" stroke-width="6" stroke-linecap="round"/><circle cx="76" cy="14" r="7" fill="#ff8c42"/>',
      pump: '<rect x="38" y="34" width="20" height="42" fill="#3e6e7e"/><path d="M48 34 L78 14" stroke="#a89a82" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="13" r="7" fill="#c89443"/><path d="M58 52 L82 52 L82 64" fill="none" stroke="#3e6e7e" stroke-width="8"/>',
      veil: '<path d="M16 78 Q10 34 48 12 Q86 34 80 78 Q64 62 48 78 Q32 62 16 78Z" fill="#4a3a5e"/><circle cx="36" cy="42" r="5" fill="#c9b8e8"/><circle cx="60" cy="42" r="5" fill="#c9b8e8"/>',
      compass: '<circle cx="48" cy="44" r="32" fill="#2e3a42" stroke="#c89443" stroke-width="5"/><path d="M48 20 L56 44 L48 68 L40 44 Z" fill="#ff5e3e"/><path d="M24 44 L48 38 L72 44 L48 50Z" fill="#e8e2d2"/>',
      door: '<rect x="24" y="10" width="48" height="70" rx="4" fill="#3e5a66" stroke="#9fe8ff" stroke-width="4"/><circle cx="62" cy="46" r="6" fill="#c89443"/><path d="M24 32 L72 32 M24 58 L72 58" stroke="#9fe8ff" stroke-width="3"/>',
      drain: '<circle cx="48" cy="44" r="30" fill="none" stroke="#3e9e8e" stroke-width="7"/><path d="M48 24 L48 56 M36 44 L48 58 L60 44" fill="none" stroke="#3e9e8e" stroke-width="7" stroke-linecap="round"/>',
      engine: '<circle cx="48" cy="44" r="24" fill="#5d4a3a" stroke="#c89443" stroke-width="5"/><circle cx="48" cy="44" r="10" fill="#ff8c42"/><path d="M48 12 L48 24 M48 64 L48 76 M16 44 L28 44 M68 44 L80 44" stroke="#c89443" stroke-width="7" stroke-linecap="round"/>',
      plate: '<path d="M20 16 L76 16 L84 72 L12 72 Z" fill="#4c5a62" stroke="#cfd8dc" stroke-width="4"/><circle cx="30" cy="28" r="5" fill="#c89443"/><circle cx="66" cy="28" r="5" fill="#c89443"/><circle cx="28" cy="60" r="5" fill="#c89443"/><circle cx="68" cy="60" r="5" fill="#c89443"/>',
      heart: '<path d="M48 80 Q12 54 18 30 Q24 10 48 24 Q72 10 78 30 Q84 54 48 80Z" fill="#8e2e2e"/><path d="M34 34 Q44 26 54 34" stroke="#ffb347" stroke-width="5" fill="none"/>',
      oath: '<path d="M48 8 Q62 28 56 44 Q72 38 70 56 Q66 76 48 76 Q30 76 26 56 Q24 38 40 44 Q34 28 48 8Z" fill="#c8642e"/><rect x="30" y="72" width="36" height="7" fill="#c89443"/>',
      lens: '<circle cx="48" cy="44" r="26" fill="#15343d" stroke="#c89443" stroke-width="6"/><circle cx="48" cy="44" r="11" fill="#ffe9b0"/>',
      medal: '<circle cx="48" cy="54" r="22" fill="#2c2620" stroke="#c89443" stroke-width="5"/><path d="M36 36 L28 10 L44 18 L52 10 L60 36" fill="#7a3b2e"/><circle cx="48" cy="54" r="8" fill="#ff8c42"/>',
      drop: '<path d="M48 8 Q72 40 72 56 Q72 78 48 78 Q24 78 24 56 Q24 40 48 8Z" fill="#c8642e"/><circle cx="40" cy="56" r="6" fill="#ffd23e"/>',
      bell: '<path d="M28 66 Q28 30 48 22 Q68 30 68 66 L76 74 L20 74Z" fill="#c89443"/><circle cx="48" cy="82" r="6" fill="#8a6a34"/><rect x="42" y="10" width="12" height="12" fill="#8a6a34"/>',
      seal: '<circle cx="48" cy="44" r="28" fill="#3e6e7e" stroke="#9fe8ff" stroke-width="5"/><path d="M34 44 L44 56 L64 32" fill="none" stroke="#e8f6ff" stroke-width="7" stroke-linecap="round"/>',
      needle: '<path d="M22 74 Q44 40 78 14" stroke="#cfd8dc" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="70" cy="22" rx="9" ry="5" fill="none" stroke="#cfd8dc" stroke-width="4" transform="rotate(-38 70 22)"/><path d="M30 62 Q22 48 34 40" stroke="#9a7ac8" stroke-width="4" fill="none"/>',
      spear: '<path d="M48 4 L60 34 L48 44 L36 34Z" fill="#ffe9b0"/><rect x="44" y="40" width="8" height="42" fill="#7a5a38"/><path d="M30 52 Q48 44 66 52" stroke="#c89443" stroke-width="5" fill="none"/>',
      match: '<rect x="44" y="34" width="8" height="44" fill="#c9a07a" transform="rotate(14 48 56)"/><circle cx="40" cy="28" r="11" fill="#ff5e3e"/><path d="M40 8 Q52 22 46 34 Q58 28 54 44 Q50 56 40 54 Q28 52 30 38 Q32 26 40 8Z" fill="#ff8c42"/>',
    };
    return '<svg viewBox="0 0 96 88" class="motif-svg">' + (g[art] || g.lantern) + '</svg>';
  };

  ED.roomIcon = function roomIcon(kind) {
    var g = {
      battle: '<path d="M14 46 L40 12 L46 18 L24 50 Z" fill="#cfd8dc"/><path d="M46 46 L20 12 L14 18 L36 50Z" fill="#a89a82"/><rect x="10" y="46" width="14" height="6" fill="#c89443" transform="rotate(-40 17 49)"/><rect x="36" y="46" width="14" height="6" fill="#c89443" transform="rotate(40 43 49)"/>',
      elite: '<path d="M30 6 Q52 6 52 28 Q52 42 44 48 L44 56 L16 56 L16 48 Q8 42 8 28 Q8 6 30 6Z" fill="#e8e2d2"/><circle cx="20" cy="30" r="6" fill="#14181d"/><circle cx="40" cy="30" r="6" fill="#14181d"/><path d="M24 48 L24 56 M30 48 L30 56 M36 48 L36 56" stroke="#14181d" stroke-width="3"/>',
      event: '<text x="30" y="48" font-size="44" font-weight="bold" fill="#c9b8e8" text-anchor="middle">?</text>',
      shop: '<path d="M16 22 L44 22 L50 52 Q30 60 10 52Z" fill="#7a5a38"/><circle cx="30" cy="38" r="9" fill="#ffd23e"/><path d="M20 22 Q30 8 40 22" fill="none" stroke="#c89443" stroke-width="5"/>',
      treasure: '<rect x="8" y="26" width="44" height="28" rx="4" fill="#6e4a26"/><path d="M8 30 Q30 8 52 30Z" fill="#8a5f30"/><rect x="25" y="28" width="10" height="14" fill="#ffd23e"/>',
      rest: '<path d="M30 8 Q42 24 38 36 Q50 30 48 44 Q45 58 30 58 Q15 58 12 44 Q10 30 22 36 Q18 22 30 8Z" fill="#ff8c42"/><path d="M14 60 L46 52 M14 52 L46 60" stroke="#7a5a38" stroke-width="6" stroke-linecap="round"/>',
      boss: '<path d="M8 48 L12 18 L24 34 L30 12 L36 34 L48 18 L52 48Z" fill="#c89443"/><rect x="8" y="48" width="44" height="8" fill="#8a6a34"/><circle cx="30" cy="40" r="5" fill="#ff5e3e"/>',
    };
    return '<svg viewBox="0 0 60 64" class="room-svg">' + (g[kind] || g.battle) + '</svg>';
  };

  // Layered backdrop: rock wall, timber supports, a great pipe, black water.
  ED.mineBackdrop = function mineBackdrop() {
    return '<svg class="backdrop-svg" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="1000" height="460" fill="#101820"/>' +
      '<path d="M0 0 L180 40 L320 10 L520 50 L700 16 L880 44 L1000 20 L1000 460 L0 460Z" fill="#16202a"/>' +
      '<path d="M0 120 L220 90 L430 130 L650 96 L1000 128 L1000 460 L0 460Z" fill="#131c26"/>' +
      '<path d="M120 60 L260 120 L180 210 L60 160Z M620 40 L760 110 L690 200 L560 130Z M840 90 L960 150 L900 240 L790 180Z" fill="#1b2836" opacity="0.8"/>' +
      // timber supports
      '<g fill="#3a2c1c"><rect x="86" y="30" width="26" height="380"/><rect x="470" y="20" width="26" height="390"/><rect x="856" y="30" width="26" height="380"/>' +
      '<rect x="60" y="44" width="880" height="22"/><rect x="60" y="210" width="880" height="16" opacity="0.7"/></g>' +
      '<g stroke="#2c2114" stroke-width="10"><path d="M112 66 L210 150 M470 66 L380 150 M882 66 L790 150"/></g>' +
      // great pipe
      '<path d="M0 300 L1000 282" stroke="#24343e" stroke-width="34"/>' +
      '<path d="M0 292 L1000 274" stroke="#31454f" stroke-width="8"/>' +
      '<g fill="#1a2831"><rect x="240" y="272" width="18" height="44"/><rect x="640" y="264" width="18" height="44"/></g>' +
      // hanging chains: two lit mine lanterns, one dead
      '<path d="M330 66 L330 140 M700 66 L700 120 M520 66 L520 104" stroke="#4c4238" stroke-width="5" stroke-dasharray="8 6"/>' +
      '<ellipse cx="330" cy="162" rx="46" ry="46" fill="#ffbd59" opacity="0.11"/>' +
      '<path d="M316 142 L344 142 L338 178 L322 178Z" fill="#3a2c14" stroke="#c89443" stroke-width="4"/>' +
      '<circle cx="330" cy="160" r="10" fill="#ffe9b0"/>' +
      '<ellipse cx="520" cy="124" rx="44" ry="44" fill="#ffbd59" opacity="0.13"/>' +
      '<path d="M508 106 L532 106 L527 136 L513 136Z" fill="#3a2c14" stroke="#c89443" stroke-width="3"/>' +
      '<circle cx="520" cy="121" r="8" fill="#ffe9b0"/>' +
      '<circle cx="700" cy="132" r="10" fill="#2c2620" stroke="#4c4238" stroke-width="3"/>' +
      // drifting fog bands over the water
      '<ellipse cx="260" cy="372" rx="300" ry="26" fill="#9fc4cc" opacity="0.10"/>' +
      '<ellipse cx="760" cy="352" rx="340" ry="30" fill="#9fc4cc" opacity="0.08"/>' +
      // black water with lantern reflections
      '<rect y="392" width="1000" height="68" fill="#0d2129"/>' +
      '<path d="M0 392 Q120 384 260 392 T520 392 T780 392 T1000 390 L1000 460 L0 460Z" fill="#17404f"/>' +
      '<path d="M0 392 Q120 384 260 392 T520 392 T780 392 T1000 390" fill="none" stroke="#5ee6e6" stroke-width="3" opacity="0.5"/>' +
      '<g stroke="#ffbd59" stroke-width="4" opacity="0.5" stroke-linecap="round">' +
      '<path d="M150 408 L230 408 M180 424 L280 424 M620 412 L700 412 M660 430 L740 430"/></g>' +
      '<g stroke="#3e6e7e" stroke-width="3" opacity="0.6" stroke-linecap="round">' +
      '<path d="M60 436 L180 436 M420 420 L560 420 M800 438 L940 438"/></g>' +
      '</svg>';
  };
})();
