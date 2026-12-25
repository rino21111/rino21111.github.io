// How much everyone in the chapters is made stronger or weaker, so that no one is
// simply the best. Written by rate.js from fights between random teams.
(function (FO) {
'use strict';
FO.strength={
  knight:2.85, lancer:2.22, lancer_picador:1.66, lancer_champion:1.83, knight_paladin:1.47, knight_templar:0.59, knight_warden:0.659,
  shielder:3.12, shield_pavise:3.05, shield_mirror:1.32, shield_aegis:1.78, shield_basher:2.12, shield_spiked:1.68, shield_ram:0.836,
  viking:1.13, viking_berserker:1.2, viking_jarl:2.01, viking_skald:1.54, axeman:1.85, viking_seawolf:2.73, viking_frost:1.42,
  pikeman:4.33, pike_halberd:3.49, pike_impaler:1.54, pike_dread:1.81, hoplite:2.61, hoplite_phalanx:3.96, hoplite_testudo:6.83, netter:1.67, netter_retiarius:1.66, netter_dragnet:2.59,
  archer:2.51, firearcher:2.17, firearcher_flare:1.79, firearcher_firerain:2.62, archer_hook:2.54, archer_skeet:1.25, archer_harpoon:1.18, crossbow:1.27, crossbow_arbalest:0.731, crossbow_ballista:0.617, longbow:1.98, archer_marksman:0.591, archer_deadeye:0.562,
  wizard:0.99, waterwizard:1.79, waterwizard_thunder:1.1, waterwizard_maelstrom:1.58, frostwizard:0.986, frostwizard_glacier:0.812, frostwizard_iceage:1.03, firewizard:2.33, firewizard_wildfire:1.92, firewizard_phoenix:0.893, airwizard:0.971, airwizard_cyclone:0.615, airwizard_tornado:0.271,
  ninja:2.24, ninja_smoke:2.28, assassin:0.947, assassin_phantom:1.51, ninja_poison:1.48, ninja_plague:1.16, ninja_miasma:1.39,
  witch:0.385, witch_frog:0.462, witch_plague:0.789, witch_crone:0.18, witch_piper:1.14, witch_choir:1.03, witch_maestro:0.0465,
  alchemist:9.39, alch_firebrand:1.82, alch_napalm:3.06, alch_firestorm:1.7, alch_acid:2.48, alch_gas:2.71, alch_doctor:1.02,
  bomber:2.51, bomber_potato:1.98, bomber_chain:1.61, bomber_cracker:1.1, sapper:2.81, bomber_tunnel:1.54, bomber_mines:1.08, grenadier:4.95, grenadier_shrapnel:1.39, grenadier_mortar:1.41,
  hedgehog:5.1, hog_porcupine:3.34, hog_quill:1.46, hog_thornback:1.27, hog_armadillo:2.56, hog_glypto:0.779, hog_ankylo:0.649,
  troll:0.682, troll_stone:0.552, troll_bridge:0.761, troll_flood:0.228, troll_rain:0.481, troll_bog:0.521, troll_moss:0.208,
  monkey:1.6, monkey_chimp:2.85, gorilla:0.586, gorilla_silverback:0.486, monkey_baboon:1.58, monkey_mandrill:1.65, monkey_drill:1.28,
  valkyrie:0.809, valk_maiden:0.797, valk_chooser:0.322, valk_queen:0.225, valk_diver:0.522, valk_reaver:0.437, valk_sun:0.454,
  necromancer:1.03, necro_lord:0.72, necro_lich:0.765, necro_king:0.581, necro_souls:1.1, necro_banshee:1.01, necro_reaper:1.04,
  golem:0.488, golem_quake:0.968, golem_magnet:0.593, golem_lodestone:0.309, golem_kiln:0.436, golem_lava:0.572, golem_volcano:0.27,
  vampire:1.5, vamp_wing:1.05, vamp_mist:0.265, vamp_terror:0.598, vamp_drinker:1.33, vamp_count:0.931, vamp_lord:0.669,
  werewolf:0.913, wolf_howler:0.784, wolf_alpha:1.27, wolf_moonmad:0.8, wolf_scent:1.07, wolf_maneater:0.8, wolf_lycan:1.08,
  boar:1.54, rhino:0.821, rhino_woolly:0.313, rhino_mammoth:0.141, boar_warthog:1.7, boar_warpig:0.803, boar_razorback:1.01,
  snowman:1.28, snow_blizzard:1.17, snow_avalanche:1.04, snow_roller:0.746, snow_slush:2.38, snow_icebound:1.29, snow_permafrost:0.852,
  cub:2.48, cub_lioness:1.87, lion:0.583, lion_nemean:0.649, cub_tiger:1.89, cub_sabre:1.22, cub_manticore:0.591,
  dryad:1.17, dryad_briar:1.27, dryad_grove:0.578, dryad_treant:0.179, dryad_blossom:0.681, dryad_spore:0.518, dryad_may:0.214,
  catapult:0.863, catapult_trebuchet:0.627, catapult_shaker:0.541, catapult_warwolf:0.185, catapult_flinger:0.852, catapult_circus:0.873, catapult_finale:0.672,
  minotaur:0.474, mino_bull:0.424, mino_gorer:0.219, mino_brazen:0.163, mino_keeper:0.537, mino_axe:0.51, mino_lord:0.25,
  babydragon:1.4, drg_scorcher:0.169, dragon:0.0484, drg_comet:0.0418, drg_frostling:0.108, drg_ice:0.0116, drg_blizzard:0.003, drg_spark:0.414, drg_storm:0.0478, drg_thunder:0.0548, drg_hoarder:0.305, drg_gold:0.131, drg_gilder:0.0111,
  ghost:2.36, ghost_possessor:1.16, ghost_puppet:0.81, ghost_thief:0.274, ghost_wraith:1.35, ghost_spectre:0.871, ghost_dread:0.452,
  mummy:1.9, mummy_accursed:0.535, mummy_scarab:0.383, mummy_pharaoh:0.635, mummy_embalmed:1.54, mummy_heartless:0.647, mummy_tomb:0.165,
};
})(typeof window==='undefined'?global.FO:window.FO);
