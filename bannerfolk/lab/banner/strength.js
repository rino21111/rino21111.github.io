// How much everyone in the chapter is made stronger or weaker, so that no one is
// simply the best. Written by rate.js from fights between random teams.
(function (FO) {
'use strict';
FO.strength={
  knight:1.97, lancer:1.15, lancer_picador:1.09, lancer_champion:0.93, knight_paladin:1.06, knight_templar:0.722, knight_warden:0.623,
  shielder:2.7, shield_pavise:2.62, shield_mirror:2.01, shield_aegis:2.07, shield_basher:1.68, shield_spiked:1.07, shield_ram:0.998,
  viking:1.71, viking_berserker:1.61, viking_jarl:1.5, viking_skald:1.14, axeman:1.3, viking_seawolf:1.65, viking_frost:1.19,
  pikeman:2.96, pike_halberd:2.99, pike_impaler:2.67, pike_dread:1.96, hoplite:3.76, hoplite_phalanx:2.4, hoplite_testudo:3.77, netter:2.02, netter_retiarius:1.77, netter_dragnet:1.77,
  archer:2.11, firearcher:1.57, firearcher_flare:1.4, firearcher_firerain:1.62, archer_hook:1.47, archer_skeet:1.52, archer_harpoon:0.988, crossbow:1.46, crossbow_arbalest:0.783, crossbow_ballista:0.605, longbow:3.01, archer_marksman:0.622, archer_deadeye:0.674,
  wizard:1.02, waterwizard:2.16, waterwizard_thunder:0.875, waterwizard_maelstrom:1.12, frostwizard:0.741, frostwizard_glacier:0.819, frostwizard_iceage:0.435, firewizard:1.21, firewizard_wildfire:0.978, firewizard_phoenix:0.749, airwizard:0.845, airwizard_cyclone:0.503, airwizard_tornado:0.393,
  ninja:2.15, ninja_smoke:1.58, assassin:1.03, assassin_phantom:0.832, ninja_poison:1.9, ninja_plague:1.29, ninja_miasma:1.64,
  witch:1.16, witch_frog:0.508, witch_plague:0.278, witch_crone:0.137, witch_piper:0.847, witch_choir:1.02, witch_maestro:0.05,
  alchemist:7.93, alch_firebrand:1.96, alch_napalm:2.32, alch_firestorm:1.63, alch_acid:1.92, alch_gas:1.91, alch_doctor:1.61,
  bomber:2.03, bomber_potato:1.38, bomber_chain:1.26, bomber_cracker:1.11, sapper:2.23, bomber_tunnel:1.65, bomber_mines:1.47, grenadier:3.36, grenadier_shrapnel:1.96, grenadier_mortar:0.948,
  hedgehog:3.9, hog_porcupine:2.14, hog_quill:1.83, hog_thornback:1.04, hog_armadillo:2.37, hog_glypto:0.867, hog_ankylo:0.344,
  troll:0.471, troll_stone:0.446, troll_bridge:0.363, troll_flood:0.199, troll_rain:0.32, troll_bog:0.3, troll_moss:0.188,
  monkey:2.18, monkey_chimp:1.2, gorilla:0.645, gorilla_silverback:0.406, monkey_baboon:1.91, monkey_mandrill:1.06, monkey_drill:0.897,
  valkyrie:0.717, valk_maiden:0.639, valk_chooser:0.317, valk_queen:0.252, valk_diver:0.597, valk_reaver:0.464, valk_sun:0.321,
  necromancer:1.34, necro_lord:0.921, necro_lich:0.8, necro_king:0.172, necro_souls:1.24, necro_banshee:0.69, necro_reaper:0.6,
  golem:0.689, golem_quake:0.596, golem_magnet:0.508, golem_lodestone:0.412, golem_kiln:0.384, golem_lava:0.415, golem_volcano:0.303,
  vampire:1.76, vamp_wing:0.841, vamp_mist:0.469, vamp_terror:0.286, vamp_drinker:0.95, vamp_count:0.853, vamp_lord:0.646,
  werewolf:1.22, wolf_howler:1.17, wolf_alpha:0.991, wolf_moonmad:0.236, wolf_scent:0.94, wolf_maneater:0.731, wolf_lycan:0.646,
  boar:1.6, rhino:0.441, rhino_woolly:0.272, rhino_mammoth:0.174, boar_warthog:1.06, boar_warpig:0.938, boar_razorback:0.774,
};
})(typeof window==='undefined'?global.FO:window.FO);
