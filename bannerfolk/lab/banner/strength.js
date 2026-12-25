// How much everyone in the chapters is made stronger or weaker, so that no one is
// simply the best. Written by rate.js from fights between random teams.
(function (FO) {
'use strict';
FO.strength={
  knight:1.87, lancer:1.25, lancer_picador:1.02, lancer_champion:1.21, knight_paladin:1.38, knight_templar:0.712, knight_warden:0.793,
  shielder:3.17, shield_pavise:2.61, shield_mirror:2.27, shield_aegis:2.32, shield_basher:1.7, shield_spiked:1.36, shield_ram:0.945,
  viking:1.96, viking_berserker:1.99, viking_jarl:1.59, viking_skald:1.54, axeman:1.78, viking_seawolf:1.99, viking_frost:1.05,
  pikeman:2.81, pike_halberd:2.59, pike_impaler:1.98, pike_dread:2.57, hoplite:5.36, hoplite_phalanx:2.92, hoplite_testudo:4.88, netter:2.3, netter_retiarius:2.07, netter_dragnet:2.26,
  archer:2.34, firearcher:1.85, firearcher_flare:2.28, firearcher_firerain:2.17, archer_hook:2.04, archer_skeet:1.94, archer_harpoon:1.13, crossbow:1.62, crossbow_arbalest:1.12, crossbow_ballista:0.732, longbow:3.62, archer_marksman:1, archer_deadeye:0.745,
  wizard:1.09, waterwizard:2.05, waterwizard_thunder:1.51, waterwizard_maelstrom:0.989, frostwizard:1.45, frostwizard_glacier:1.05, frostwizard_iceage:0.963, firewizard:1.42, firewizard_wildfire:1.54, firewizard_phoenix:1.31, airwizard:1.31, airwizard_cyclone:0.704, airwizard_tornado:0.653,
  ninja:2.44, ninja_smoke:1.6, assassin:1.25, assassin_phantom:1.27, ninja_poison:2.51, ninja_plague:2.4, ninja_miasma:2.65,
  witch:0.666, witch_frog:0.173, witch_plague:0.304, witch_crone:0.129, witch_piper:0.773, witch_choir:0.774, witch_maestro:0.0291,
  alchemist:7.03, alch_firebrand:2.13, alch_napalm:2.49, alch_firestorm:2.12, alch_acid:2.42, alch_gas:1.95, alch_doctor:2.03,
  bomber:2.42, bomber_potato:2.04, bomber_chain:1.43, bomber_cracker:2.15, sapper:2.91, bomber_tunnel:2.03, bomber_mines:2.1, grenadier:3.15, grenadier_shrapnel:2.79, grenadier_mortar:1.29,
  hedgehog:4.38, hog_porcupine:2.9, hog_quill:1.83, hog_thornback:1.78, hog_armadillo:2.88, hog_glypto:0.757, hog_ankylo:0.465,
  troll:0.465, troll_stone:0.469, troll_bridge:0.413, troll_flood:0.269, troll_rain:0.34, troll_bog:0.482, troll_moss:0.171,
  monkey:2.43, monkey_chimp:1.66, gorilla:0.65, gorilla_silverback:0.502, monkey_baboon:2.51, monkey_mandrill:1.32, monkey_drill:1.06,
  valkyrie:0.876, valk_maiden:0.61, valk_chooser:0.445, valk_queen:0.276, valk_diver:0.765, valk_reaver:0.497, valk_sun:0.396,
  necromancer:1.62, necro_lord:1.78, necro_lich:1.08, necro_king:0.54, necro_souls:1.62, necro_banshee:1.32, necro_reaper:1.26,
  golem:0.677, golem_quake:0.716, golem_magnet:0.592, golem_lodestone:0.445, golem_kiln:0.455, golem_lava:0.518, golem_volcano:0.303,
  vampire:1.72, vamp_wing:1.35, vamp_mist:0.475, vamp_terror:0.318, vamp_drinker:0.976, vamp_count:0.977, vamp_lord:0.604,
  werewolf:1.8, wolf_howler:1.79, wolf_alpha:1.27, wolf_moonmad:0.635, wolf_scent:1.28, wolf_maneater:0.923, wolf_lycan:0.898,
  boar:1.46, rhino:0.545, rhino_woolly:0.337, rhino_mammoth:0.175, boar_warthog:1.31, boar_warpig:1.14, boar_razorback:0.806,
  snowman:1.83, snow_blizzard:1.37, snow_avalanche:0.82, snow_roller:1.1, snow_slush:1.71, snow_icebound:1.03, snow_permafrost:0.709,
  cub:2.58, cub_lioness:1.74, lion:0.681, lion_nemean:0.463, cub_tiger:1.5, cub_sabre:0.622, cub_manticore:0.564,
  dryad:1.9, dryad_briar:1.14, dryad_grove:0.43, dryad_treant:0.207, dryad_blossom:1.12, dryad_spore:0.321, dryad_may:0.143,
  catapult:0.651, catapult_trebuchet:0.617, catapult_shaker:0.578, catapult_warwolf:0.284, catapult_flinger:0.811, catapult_circus:0.537, catapult_finale:0.609,
  minotaur:0.526, mino_bull:0.56, mino_gorer:0.355, mino_brazen:0.21, mino_keeper:0.63, mino_axe:0.442, mino_lord:0.346,
  babydragon:1.2, drg_scorcher:0.234, dragon:0.0855, drg_comet:0.0646, drg_frostling:0.136, drg_ice:0.00341, drg_blizzard:0.003, drg_spark:0.278, drg_storm:0.0777, drg_thunder:0.0666, drg_hoarder:0.244, drg_gold:0.0856, drg_gilder:0.0152,
  ghost:2.77, ghost_possessor:1.47, ghost_puppet:1.03, ghost_thief:0.601, ghost_wraith:1.26, ghost_spectre:0.914, ghost_dread:0.307,
  mummy:2.25, mummy_accursed:1.07, mummy_scarab:0.438, mummy_pharaoh:0.322, mummy_embalmed:0.845, mummy_heartless:0.745, mummy_tomb:0.324,
};
})(typeof window==='undefined'?global.FO:window.FO);
