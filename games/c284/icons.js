// Vector pictograms shared by the request bubbles and the lift buttons.
const $ = (id) => document.getElementById(id);
const signs = [
  '',
  'おさかな',
  'にんじん',
  'カップケーキ',
  'きのこ',
  'おほしさま',
  'おはな',
  'まほう',
  'うきわ',
  'アイス',
  'おうかん',
];
const hues = [
  '',
  '#158fcf',
  '#49ac48',
  '#f25770',
  '#fc712c',
  '#8161d8',
  '#f59318',
  '#8049c2',
  '#1bafaf',
  '#f6738d',
  '#e79b23',
];
const art = [
  '',
  `<path fill="#087ac4" d="M38 37Q48 8 69 15L72 35M43 66Q55 93 70 80L70 64M67 51Q92 22 96 29Q100 36 93 51Q101 69 96 75Q88 81 67 51"/>
<path fill="#139de9" d="M4 51Q8 22 43 22Q66 22 83 52Q65 82 35 81Q8 79 4 51"/>
<path fill="#7de6ff" d="M7 56Q48 73 80 56Q64 81 35 80Q13 78 7 56"/>
<path fill="#087ac4" d="M43 48Q52 40 67 43Q61 66 43 55"/>
<path fill="#fff" d="M16 36Q22 24 44 26Q52 30 42 32Q27 32 16 36" opacity=".6"/>
<circle fill="#fff" cx="26" cy="47" r="10"/><circle fill="#19355d" cx="25" cy="47" r="6.8"/><circle fill="white" cx="23" cy="45" r="2.2"/>
<path fill="none" d="M7 55Q11 64 19 58" stroke="#133e62" stroke-width="3.3"/>`,
  `<g transform="rotate(39 50 50)">
<path fill="#27a441" d="M48 31Q11 7 29 3Q39 0 47 20Q36 -9 53 -8Q65 -5 56 19Q71 -7 78 5Q86 19 55 31Z"/>
<path fill="#89ce32" d="M45 20Q36 -9 53 -8Q62 -5 54 20L50 30"/>
<path fill="#ed6114" d="M23 40Q19 22 50 22Q81 22 77 42Q72 69 55 101Q50 111 44 101Q28 70 23 40"/>
<path fill="#ff8821" d="M23 40Q22 23 49 23Q73 22 69 43L49 99Q46 104 40 91Q25 53 23 40"/>
<path d="M32 41Q31 31 47 30" stroke="#ffd369" stroke-width="7" fill="none"/>
<path d="M29 53L44 52M61 40L75 40M56 68H67M40 81H47" stroke="#e9580b" stroke-width="4.3"/></g>`,
  `<path fill="#cf345e" d="M14 51L25 88Q50 98 75 88L86 51Z"/><path fill="#ff6f8c" d="M17 51L28 85Q50 94 72 85L82 51Z"/>
<path fill="none" stroke="#ffbdbe" stroke-width="6.5" d="M32 61L36 81M50 62V84M68 61L64 81"/>
<path fill="#a4492c" d="M11 56Q12 34 50 34Q87 34 89 56Q82 69 69 61Q52 73 34 62Q17 68 11 56"/>
<path fill="#ffafc7" d="M11 48Q11 40 24 35Q22 26 39 23Q58 8 65 22Q80 26 78 36Q95 41 88 53Q83 62 68 55Q55 68 34 56Q12 64 11 48"/>
<path fill="#fff4e3" d="M13 46Q13 40 24 35Q22 26 39 23Q58 8 65 22Q76 25 77 35Q88 37 87 46Q82 54 68 47Q48 59 33 49Q19 55 13 46"/>
<path d="M50 17Q48 9 59 3" stroke="#4a8729" stroke-width="5" fill="none"/>
<circle cx="50" cy="19" r="12" fill="#eb1e43"/><circle cx="46" cy="15" r="4" fill="#ffabb2"/>
<path d="M24 42L30 39M59 37L65 42" stroke="#fa6181" stroke-width="5"/><path d="M41 37L45 42M70 33L72 29" stroke="#20c3be" stroke-width="5"/>`,
  `<rect x="29" y="40" width="42" height="51" rx="16" fill="#ffdb97" stroke="#bd6528" stroke-width="4"/><path d="M4 55C4 -7 96 -7 96 55Q94 68 50 60Q6 68 4 55" fill="#f34537"/><g fill="ivory"><circle cx="27" cy="40" r="10"/><circle cx="56" cy="23" r="11"/><circle cx="76" cy="46" r="9"/></g><path stroke="#63372b" stroke-width="6" d="M42 71V76M58 71V76"/>`,
  `<path fill="#ffda22" stroke="#f29719" stroke-width="6" d="M50 6L64 33L95 39L73 60L78 92L50 77L22 92L27 60L5 39L36 33Z"/><path stroke="#62351d" stroke-width="6" d="M41 45V54M59 45V54"/>`,
  Array.from(
    { length: 6 },
    (_, i) => `<ellipse cx="50" cy="25" rx="17" ry="21" transform="rotate(${i * 60} 50 50)" fill="#ff6782"/>`,
  ).join('') + '<circle cx="50" cy="50" r="21" fill="#ffca17" stroke="#ffef68" stroke-width="5"/>',
  `<path fill="#8146c4" d="M22 64L48 6L74 24L53 21L79 64Q117 86 50 90Q-18 86 22 64"/><path stroke="#f9a419" stroke-width="11" d="M26 59Q51 68 74 59"/><path fill="#ffe852" d="M49 26L54 36L66 37L56 44L59 54L49 48L40 54L42 44L34 37L45 36"/>`,
  `<g fill="none" stroke-width="24"><circle cx="50" cy="50" r="33" stroke="#ff4939"/><circle cx="50" cy="50" r="33" stroke="#fff6e1" stroke-dasharray="26 26" stroke-linecap="butt"/></g><circle fill="none" cx="50" cy="50" r="45" stroke="#df744e" stroke-width="4"/>`,
  `<path fill="#efa039" d="M24 48L50 99L77 48Z"/><path d="M38 68L63 59M46 79L58 74" stroke="#bf6428" stroke-width="5"/><circle cx="50" cy="26" r="23" fill="#ff7b9f"/><circle cx="33" cy="43" r="20" fill="#804329"/><circle cx="66" cy="43" r="20" fill="#36d7bb"/>`,
  `<path d="M9 27L31 46L50 14L70 46L92 27L81 82H19Z" fill="#ffce13" stroke="#f18912" stroke-width="5"/><g fill="#ea435f"><circle cx="50" cy="57" r="10"/><circle cx="10" cy="26" r="8"/><circle cx="90" cy="26" r="8"/><circle cx="50" cy="15" r="9"/></g><path stroke="#ffec7c" stroke-width="6" d="M29 73H71"/>`,
];
const controls = {
  sound:
    '<path fill="#107e98" d="M12 42Q12 37 18 37H29L50 19Q55 16 55 24V76Q55 84 50 81L29 63H18Q12 63 12 57Z"/><path d="M66 35Q80 50 66 65M76 23Q101 50 76 77" fill="none" stroke="#107e98" stroke-width="7"/>',
  mute: '<path fill="#54778a" d="M12 42Q12 37 18 37H29L50 19Q55 16 55 24V76Q55 84 50 81L29 63H18Q12 63 12 57Z"/><path d="M65 39L86 61M86 39L65 61" stroke="#d34838" stroke-width="8"/>',
  album:
    '<g transform="rotate(-10 50 50)"><rect x="19" y="16" width="65" height="75" rx="10" fill="#903722"/><rect x="22" y="69" width="59" height="17" rx="6" fill="#ffd596"/><rect x="19" y="10" width="65" height="68" rx="8" fill="#fb5634"/><path stroke="#ffad44" stroke-width="6" d="M31 14V73"/><g fill="#fff3c9"><path d="M43 56C44 44 61 36 65 49C82 64 58 58 54 60Q44 64 43 56"/><circle cx="44" cy="39" r="5"/><circle cx="55" cy="32" r="5"/><circle cx="67" cy="36" r="5"/></g></g>',
  go: '<path d="M20 50H78M52 22L80 50L52 78" stroke="white" stroke-width="16" fill="none"/>',
  replay: '<path d="M82 52A32 32 0 1 1 65 22M69 4L70 29L45 30" stroke="white" stroke-width="12" fill="none"/>',
  close: '<path d="M28 28L72 72M28 72L72 28" stroke="white" stroke-width="15"/>',
};
function icon(key) {
  return `<svg viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[key] || controls[key]}</svg>`;
}
