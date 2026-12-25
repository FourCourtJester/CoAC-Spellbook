# Native item scaling

From the client's ItemStat.dbc, by the data update. CoAC scales loot and quest rewards per copy
(AscensionNativeItemScaling.cpp): the item keeps its ID, but a copy looted at level 60 takes its
ladder's row for level 65, or the ladder's top row when lower. The planner shows the stored item.
Worldforged-tagged items, heirlooms and items with ScalingStatDistribution are not scaled.

- Gear in the data: 13291
- Scalable with a ladder: 4962
- Above its stored item level at level 60: 4937
  - +1: 34
  - +2: 58
  - +3: 60
  - +4: 74
  - +5: 129
  - +6: 66
  - +7: 76
  - +8: 691
  - +9: 68
  - +10: 69
  - +11: 87
  - +12: 88
  - +13: 101
  - +14: 95
  - +15: 100
  - +16: 81
  - +17: 86
  - +18: 94
  - +19: 87
  - +20: 100
  - +21: 90
  - +22: 87
  - +23: 93
  - +24: 99
  - +25: 128
  - +26: 79
  - +27: 87
  - +28: 104
  - +29: 96
  - +30: 91
  - +31: 76
  - +32: 81
  - +33: 84
  - +34: 91
  - +35: 87
  - +36: 79
  - +37: 75
  - +38: 91
  - +39: 90
  - +40: 98
  - +41: 70
  - +42: 72
  - +43: 69
  - +44: 59
  - +45: 107
  - +46: 45
  - +47: 83
  - +48: 105
  - +49: 38
  - +50: 86
  - +51: 19
  - +52: 29
  - +53: 21
  - +54: 20
  - +55: 22
  - +56: 16
  - +57: 6
  - +58: 9
  - +60: 9
  - +62: 2

| Item | Quality | Stored ilvl / req | At level 60 ilvl / req | Sell price | Stats at level 60 |
| --- | --- | --- | --- | --- | --- |
| 21157 Festive Green Dress | 6 | 10 / 10 | 65 / 60 | 0c |  |
| 21538 Festive Pink Dress | 6 | 10 / 10 | 65 / 60 | 0c |  |
| 21539 Festive Purple Dress | 6 | 10 / 10 | 65 / 60 | 0c |  |
| 21541 Festive Black Pant Suit | 6 | 10 / 10 | 65 / 60 | 0c |  |
| 21543 Festive Teal Pant Suit | 6 | 10 / 10 | 65 / 60 | 0c |  |
| 21544 Festive Blue Pant Suit | 6 | 10 / 10 | 65 / 60 | 0c |  |
| 647 Destiny | 4 | 57 / 52 | 65 / 60 | 5g 83s 54c |  |
| 809 Bloodrazor | 4 | 50 / 45 | 65 / 60 | 2g 44s 53c |  |
| 810 Hammer of the Northern Wind | 4 | 54 / 49 | 65 / 60 | 2g 82s 92c |  |
| 811 Axe of the Deep Woods | 4 | 57 / 52 | 65 / 60 | 4g 51s 3c |  |
| 812 Glowing Brightwood Staff | 4 | 54 / 49 | 65 / 60 | 3g 56s 37c | intellect 31, spirit 9, stamina 15 |
| 833 Lifestone | 4 | 56 / 51 | 65 / 60 | 1g 40s 0c |  |
| 867 Gloves of Holy Might | 4 | 42 / 37 | 65 / 60 | 1g 33s 60c | critRating 14, attackPower 20 |
| 868 Ardent Custodian | 4 | 43 / 38 | 65 / 60 | 2g 90s 7c | defenseRating 17 |
| 869 Dazzling Longsword | 4 | 41 / 36 | 65 / 60 | 2g 69s 65c |  |
| 870 Fiery War Axe | 4 | 40 / 35 | 65 / 60 | 3g 26s 38c |  |
| 871 Flurry Axe | 4 | 47 / 42 | 65 / 60 | 1g 85s 18c |  |
| 873 Staff of Jordan | 4 | 40 / 35 | 65 / 60 | 3g 30s 6c | intellect 15, spirit 16, spellPower 38 |
| 940 Robes of Insight | 4 | 47 / 42 | 65 / 60 | 1g 57s 8c | intellect 22, spirit 15 |
| 942 Freezing Band | 4 | 52 / 47 | 65 / 60 | 54s 52c | spellPower 18 |
| 943 Warden Staff | 4 | 48 / 43 | 65 / 60 | 2g 67s 90c | stamina 17, defenseRating 23 |
| 944 Elemental Mage Staff | 4 | 61 / 56 | 65 / 60 | 7g 32s 18c | spellPower 69 |
| 1168 Skullflame Shield | 4 | 59 / 54 | 65 / 60 | 2g 64s 36c |  |
| 1169 Blackskull Shield | 4 | 46 / 41 | 65 / 60 | 1g 17s 60c | spirit 15, stamina 8 |
| 1204 The Green Tower | 4 | 41 / 36 | 65 / 60 | 3g 14s 43c | spirit 7, stamina 13 |
| 1263 Brain Hacker | 4 | 60 / 55 | 65 / 60 | 6g 58s 87c |  |
| 1315 Lei of Lilies | 4 | 51 / 46 | 65 / 60 | 1g 30s 0c | spirit 15, stamina 10 |
| 1443 Jeweled Amulet of Cainwyn | 4 | 60 / 55 | 65 / 60 | 1g 5s 63c | intellect 16, spirit 10, stamina 8 |
| 1447 Ring of Saviors | 4 | 46 / 41 | 65 / 60 | 1g 13s 88c | spirit 8, stamina 14 |
| 1979 Wall of the Dead | 4 | 50 / 45 | 65 / 60 | 1g 45s 46c | strength 10, stamina 15 |
| 1980 Underworld Band | 4 | 43 / 38 | 65 / 60 | 1g 24s 0c | spirit 6, stamina 10, spellPower 12 |
| 1981 Icemail Jerkin | 4 | 44 / 39 | 65 / 60 | 1g 83s 31c | agility 5, spirit 24, stamina 15 |
| 1982 Nightblade | 4 | 44 / 39 | 65 / 60 | 3g 83s 33c |  |
| 2099 Dwarven Hand Cannon | 4 | 58 / 53 | 65 / 60 | 3g 75s 34c |  |
| 2100 Precisely Calibrated Boomstick | 4 | 48 / 43 | 65 / 60 | 1g 53s 38c | agility 14 |
| 2163 Shadowblade | 4 | 53 / 48 | 65 / 60 | 2g 91s 94c |  |
| 2164 Gut Ripper | 4 | 45 / 40 | 65 / 60 | 3g 38s 95c |  |
| 2243 Hand of Edward the Odd | 4 | 62 / 57 | 65 / 60 | 5g 48s 20c | intellect 15, spirit 14 |
| 2244 Krol Blade | 4 | 56 / 51 | 65 / 60 | 4g 32s 15c | strength 7, stamina 6, critRating 14 |
| 2245 Helm of Narv | 4 | 59 / 54 | 65 / 60 | 1g 72s 73c | agility 13, spirit 18, stamina 32 |
| 2246 Myrmidon's Signet | 4 | 58 / 53 | 65 / 60 | 1g 50s 0c | agility 7, strength 10, stamina 17 |
| 2291 Kang the Decapitator | 4 | 49 / 44 | 65 / 60 | 2g 78s 63c |  |
| 2824 Hurricane | 4 | 53 / 48 | 65 / 60 | 2g 0s 20c |  |
| 2825 Bow of Searing Arrows | 4 | 42 / 37 | 65 / 60 | 2g 5s 96c |  |
| 2915 Taran Icebreaker | 4 | 52 / 47 | 65 / 60 | 3g 45s 56c |  |
| 3075 Eye of Flame | 4 | 55 / 49 | 65 / 60 | 94s 21c | intellect 9, spirit 10, spellPower 35 |
| 9372 Sul'thraze the Lasher | 4 | 55 / 50 | 65 / 60 | 5g 16s 14c |  |
| 10847 Dragon's Call | 4 | 57 / 52 | 65 / 60 | 4g 74s 35c |  |
| 11684 Ironfoe | 4 | 57 / 55 | 65 / 60 | 3g 94s 29c | stamina 6, expertiseRating 4, attackPower 12 |
| 11726 Savage Gladiator Chain | 4 | 57 / 52 | 65 / 60 | 2g 9s 58c | agility 11, stamina 10, critRating 16, attackPower 18 |
| 11808 Circle of Flame | 4 | 57 / 54 | 65 / 60 | 1g 20s 58c | intellect 6, stamina 8, spellPower 36 |
| 12462 Embrace of the Wind Serpent | 4 | 55 / 50 | 65 / 60 | 1g 26s 71c | intellect 15, spirit 12, stamina 9, spellPower 35 |
| 12590 Felstriker | 4 | 57 / 58 | 65 / 60 | 4g 25s 42c | expertiseRating 2, attackPower 17 |
| 12592 Blackblade of Shahram | 4 | 57 / 58 | 65 / 60 | 5g 35s 77c | critRating 35, hasteRating 20 |
| 13143 Mark of the Dragon Lord | 4 | 57 / 56 | 65 / 60 | 1g 6s 86c | intellect 7, stamina 8, manaRegen 12, spellPower 16 |
| 13314 Alanna's Embrace | 4 | 57 / 57 | 65 / 60 | 1g 76s 12c | intellect 10, spirit 14, stamina 13, hasteRating 9, spellPower 14 |
| 13353 Book of the Dead | 4 | 57 / 58 | 65 / 60 | 1g 4s 53c | intellect 5, hasteRating 8 |
| 13505 Runeblade of Baron Rivendare | 4 | 57 / 58 | 65 / 60 | 5g 13s 85c | stamina 11, hasteRating 18, attackPower 41 |
| 13937 Headmaster's Charge | 4 | 57 / 57 | 65 / 60 | 5g 7s 6c | spirit 22, critRating 14, hasteRating 12, spellPower 45 |
| 14549 Boots of Avoidance | 4 | 45 / 40 | 65 / 60 | 3g 40s 94c | agility 14, stamina 11, dodgeRating 24 |
| 14551 Edgemaster's Handguards | 4 | 49 / 44 | 65 / 60 | 1g 32s 52c | hitRating 19, expertiseRating 17 |
| 14552 Stockade Pauldrons | 4 | 55 / 50 | 65 / 60 | 1g 67s 88c | spirit 10, stamina 20, defenseRating 15 |
| 14553 Sash of Mercy | 4 | 61 / 56 | 65 / 60 | 1g 7s 3c | spirit 10, stamina 14, spellPower 28 |
| 14554 Cloudkeeper Legplates | 4 | 62 / 57 | 65 / 60 | 3g 4s 92c | agility 20, strength 20, stamina 20 |
| 14555 Alcor's Sunrazor | 4 | 63 / 58 | 65 / 60 | 5g 90s 83c |  |
| 14557 The Lion Horn of Stormwind | 4 | 63 / 58 | 65 / 60 | 89s 40c | stamina 15, hitRating 10 |
| 14558 Lady Maye's Pendant | 4 | 64 / 59 | 65 / 60 | 1g 5s 0c | intellect 17, spirit 10, stamina 10 |
| 17007 Stonerender Gauntlets | 4 | 51 / 46 | 65 / 60 | 1g 46s 22c | intellect 9, spirit 20, stamina 10 |
| 17780 Blade of Eternal Darkness | 4 | 54 / 49 | 65 / 60 | 2g 92s 48c |  |
| 34227 Deadman's Hand | 4 | 36 / 29 | 65 / 60 | 1g 24s 0c | stamina 10 |
| 100248 Beaststalker's Belt | 4 | 61 / 60 | 65 / 60 | 1g 72s 35c | agility 13, intellect 8, stamina 9, hitRating 9, attackPower 17 |
| 406014 Wig's Banger | 4 | 55 / 50 | 65 / 60 | 54s 52c | strength 6, critRating 14 |
| 500820 Ring of Embered Thought | 4 | 60 / 55 | 65 / 60 | 1g 99s 16c | intellect 11, stamina 7, hasteRating 7, spellPower 10 |
| 500821 Charstone Warband | 4 | 60 / 55 | 65 / 60 | 1g 98s 36c | strength 6, stamina 7, hasteRating 7, attackPower 11 |
| 500826 Choker of Thel'dralor | 4 | 60 / 55 | 65 / 60 | 2g 7s 42c | agility 6, stamina 6, hitRating 7, critRating 6, attackPower 9 |
| 500824 High Priestess Chain | 4 | 55 / 50 | 60 / 55 | 1g 88s 81c | intellect 7, stamina 5, hasteRating 5, spellPower 7, spellPenetration 6 |
| 500825 Pendant of Lost Love | 4 | 55 / 50 | 60 / 55 | 2g 1s 12c | strength 4, stamina 5, hitRating 6, critRating 5, attackPower 7 |
| 500827 Moonbathed Necklace | 4 | 55 / 50 | 60 / 55 | 2g 7s 2c | spirit 7, stamina 5, hasteRating 5, manaRegen 7, spellPower 7 |
| 450607 Hope for Atonement | 4 | 30 / 25 | 35 / 32 | 13s 50c | strength 3 |
| 720 Brawler Gloves | 3 | 28 / 23 | 65 / 60 | 26s 76c | strength 10, stamina 9 |
| 754 Shortsword of Vengeance | 3 | 47 / 42 | 65 / 60 | 1g 47s 23c |  |
| 776 Vendetta | 3 | 31 / 26 | 65 / 60 | 1g 44s 14c | agility 13 |
| 791 Gnarled Ash Staff | 3 | 31 / 26 | 65 / 60 | 1g 76s 74c | spirit 26, stamina 10 |
| 862 Runed Ring | 3 | 50 / 45 | 65 / 60 | 1g 91s 11c |  |
| 872 Rockslicer | 3 | 21 / 16 | 65 / 60 | 60s 35c | strength 22 |
| 888 Naga Battle Gloves | 3 | 27 / 22 | 65 / 60 | 24s 52c | agility 10, strength 6, stamina 6 |
| 890 Twisted Chanter's Staff | 3 | 24 / 19 | 65 / 60 | 87s 95c | intellect 23, stamina 14 |
| 934 Stalvan's Reaper | 3 | 37 / 32 | 65 / 60 | 2g 67s 6c |  |
| 935 Night Watch Shortsword | 3 | 20 / 15 | 65 / 60 | 43s 57c | stamina 13 |
| 936 Midnight Mace | 3 | 38 / 33 | 65 / 60 | 2g 90s 52c |  |
| 937 Black Duskwood Staff | 3 | 38 / 33 | 65 / 60 | 2g 41s 19c |  |
| 1121 Feet of the Lynx | 3 | 24 / 19 | 65 / 60 | 26s 88c | agility 14, strength 5 |
| 1155 Rod of the Sleepwalker | 3 | 29 / 24 | 65 / 60 | 1g 48s 86c | intellect 22, spirit 20 |
| 1156 Lavishly Jeweled Ring | 3 | 22 / 17 | 65 / 60 | 16s 25c | intellect 15, hitRating 5 |
| 1203 Aegis of Stormwind | 3 | 54 / 49 | 65 / 60 | 1g 46s 91c | strength 6, stamina 15 |
| 1265 Scorpion Sting | 3 | 39 / 34 | 65 / 60 | 2g 94s 38c |  |
| 1292 Butcher's Cleaver | 3 | 25 / 20 | 65 / 60 | 82s 52c | agility 4, strength 10 |
| 1318 Night Reaver | 3 | 23 / 18 | 65 / 60 | 76s 66c |  |
| 1404 Tidal Charm | 3 | 45 / 40 | 65 / 60 | 2g 6s 13c |  |
| 1454 Axe of the Enforcer | 3 | 27 / 22 | 65 / 60 | 98s 45c | strength 8, stamina 6 |
| 1481 Grimclaw | 3 | 25 / 20 | 65 / 60 | 83s 45c |  |
| 1482 Shadowfang | 3 | 24 / 19 | 65 / 60 | 74s 11c |  |
| 1483 Face Smasher | 3 | 21 / 16 | 65 / 60 | 50s 65c | strength 7, stamina 7 |
| 1484 Witching Stave | 3 | 22 / 17 | 65 / 60 | 73s 7c | intellect 24, spellPower 27 |
| 1486 Tree Bark Jacket | 3 | 24 / 19 | 65 / 60 | 30s 7c | intellect 21, stamina 13 |
| 1488 Avenger's Armor | 3 | 31 / 26 | 65 / 60 | 84s 50c | strength 18, stamina 7 |
| 1489 Gloomshroud Armor | 3 | 25 / 20 | 65 / 60 | 38s 84c | strength 18, stamina 7 |
| 1491 Ring of Precision | 3 | 25 / 20 | 65 / 60 | 44s 15c | agility 11, spirit 5 |
| 1493 Heavy Marauder Scimitar | 3 | 27 / 22 | 65 / 60 | 98s 5c | strength 8, stamina 6 |
| 1602 Sickle Axe | 3 | 39 / 34 | 65 / 60 | 2g 92s 14c | agility 6, strength 7, stamina 4 |
| 1607 Soulkeeper | 3 | 54 / 49 | 65 / 60 | 2g 71s 38c | intellect 13, spirit 33 |
| 1678 Black Ogre Kickers | 3 | 37 / 32 | 65 / 60 | 1g 14s 54c | strength 6, stamina 14 |
| 1713 Ankh of Life | 3 | 45 / 40 | 65 / 60 | 1g 7s 0c |  |
| 1714 Necklace of Calisea | 3 | 43 / 38 | 65 / 60 | 50s 70c | intellect 7, spirit 7, stamina 8 |
| 1715 Polished Jazeraint Armor | 3 | 44 / 39 | 65 / 60 | 2g 57s 55c | agility 17, stamina 10, attackPower 18 |
| 1716 Robe of the Magi | 3 | 40 / 35 | 65 / 60 | 1g 26s 68c | intellect 8, spirit 7, spellPower 29 |
| 1717 Double Link Tunic | 3 | 30 / 25 | 65 / 60 | 54s 52c | defenseRating 25 |
| 1718 Basilisk Hide Pants | 3 | 43 / 38 | 65 / 60 | 2g 1s 2c | agility 21, stamina 8, hitRating 3 |
| 1720 Tanglewood Staff | 3 | 46 / 41 | 65 / 60 | 1g 63s 81c | strength 9, spirit 23, spellPower 29 |
| 1721 Viking Warhammer | 3 | 54 / 49 | 65 / 60 | 2g 23s 85c | strength 5, stamina 12 |
| 1722 Thornstone Sledgehammer | 3 | 42 / 37 | 65 / 60 | 2g 71s 53c | strength 24 |
| 1726 Poison-tipped Bone Spear | 3 | 36 / 31 | 65 / 60 | 3g 4s 58c |  |
| 1727 Sword of Decay | 3 | 28 / 23 | 65 / 60 | 1g 14s 7c |  |
| 1897 Behander | 3 | 26 / 21 | 65 / 60 | 91s 59c | agility 7, critRating 9 |
| 1903 Knee Cracker | 3 | 26 / 21 | 65 / 60 | 91s 59c | stamina 8, defenseRating 8 |
| 1929 Silk-threaded Trousers | 3 | 18 / 15 | 65 / 60 | 5s 0c | spirit 15, spellPower 20 |
| 1930 Stonemason Cloak | 3 | 18 / 13 | 65 / 60 | 8s 18c | stamina 14 |
| 1934 Stonemason Trousers | 3 | 20 / 15 | 65 / 60 | 18s 28c | agility 15, spirit 15 |
| 1935 Assassin's Blade | 3 | 24 / 19 | 65 / 60 | 74s 37c | agility 8, strength 6 |
| 1936 Goblin Screwdriver | 3 | 18 / 13 | 65 / 60 | 27s 85c | agility 13 |
| 1937 Buzz Saw | 3 | 21 / 16 | 65 / 60 | 51s 1c | agility 8, strength 6 |
| 1943 Goblin Mail Leggings | 3 | 19 / 14 | 65 / 60 | 17s 84c | strength 14, stamina 11 |
| 1944 Metalworking Gloves | 3 | 18 / 13 | 65 / 60 | 6s 49c | strength 14, stamina 5 |
| 1945 Woodworking Gloves | 3 | 18 / 13 | 65 / 60 | 6s 69c | intellect 17, spirit 11 |
| 1951 Blackwater Cutlass | 3 | 19 / 14 | 65 / 60 | 31s 46c | agility 13 |
| 1973 Orb of Deception | 3 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 1974 Mindthrust Bracers | 3 | 22 / 17 | 65 / 60 | 11s 60c | intellect 31, stamina -17 |
| 1975 Pysan's Old Greatsword | 3 | 28 / 23 | 65 / 60 | 1g 43s 61c | strength 10, spirit 25 |
| 1976 Slaghammer | 3 | 29 / 24 | 65 / 60 | 1g 58s 52c | strength 15, stamina 13 |
| 1978 Wolfclaw Gloves | 3 | 27 / 22 | 65 / 60 | 24s 53c | agility 7, strength 6, stamina 7 |
| 1985 Kam's Buckler | 3 | 26 / 21 | 65 / 60 | 67s 78c | stamina 7, blockValue 9 |
| 1992 Swampchill Fetish | 3 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 2011 Twisted Sabre | 3 | 26 / 21 | 65 / 60 | 96s 1c | spirit 13, stamina 5 |
| 2039 Plains Ring | 3 | 29 / 24 | 65 / 60 | 15s 0c | intellect 4, stamina 12 |
| 2040 Troll Protector | 3 | 48 / 43 | 65 / 60 | 95s 60c | stamina 10, blockRating 10 |
| 2041 Tunic of Westfall | 3 | 24 / 14 | 65 / 60 | 35s 30c | agility 19, stamina 9 |
| 2042 Staff of Westfall | 3 | 24 / 14 | 65 / 60 | 90s 98c | intellect 13, spirit 28 |
| 2043 Ring of Forlorn Spirits | 3 | 35 / 22 | 65 / 60 | 30s 0c | stamina 11, manaRegen 6 |
| 2044 Crescent of Forlorn Spirits | 3 | 35 / 22 | 65 / 60 | 2g 8s 80c | critRating 14 |
| 2059 Sentry Cloak | 3 | 24 / 19 | 65 / 60 | 21s 59c | agility 7, stamina 9 |
| 2098 Double-barreled Shotgun | 3 | 27 / 22 | 65 / 60 | 75s 53c | strength 4, stamina 4 |
| 2169 Buzzer Blade | 3 | 21 / 16 | 65 / 60 | 47s 18c | critRating 13 |
| 2177 Quartzstone Staff | 3 | 29 / 24 | 65 / 60 | 1g 25s 41c | intellect 17, spellPower 36 |
| 2179 Satyr's Scimitar | 3 | 18 / 13 | 65 / 60 | 30s 97c | critRating 13 |
| 2194 Diamond Hammer | 3 | 25 / 20 | 65 / 60 | 81s 92c | strength 6, stamina 8 |
| 2205 Duskbringer | 3 | 25 / 20 | 65 / 60 | 99s 3c |  |
| 2236 Blackfang | 3 | 25 / 20 | 65 / 60 | 84s 66c | spirit 17 |
| 2256 Skeletal Club | 3 | 24 / 19 | 65 / 60 | 74s 91c |  |
| 2262 Mark of Kern | 3 | 36 / 31 | 65 / 60 | 1g 74s 93c | stamina 4, attackPower 20 |
| 2264 Mantle of Thieves | 3 | 30 / 25 | 65 / 60 | 48s 95c | agility 15, stamina 6, hitRating 4 |
| 2271 Staff of the Blessed Seer | 3 | 23 / 18 | 65 / 60 | 81s 39c | spirit 9, stamina 6, spellPower 40 |
| 2276 Swampwalker Boots | 3 | 37 / 32 | 65 / 60 | 1g 2s 33c | agility 14, stamina 6 |
| 2277 Necromancer Leggings | 3 | 35 / 30 | 65 / 60 | 90s 52c | intellect 13, stamina 14, spellPower 9 |
| 2278 Forest Tracker Epaulets | 3 | 31 / 26 | 65 / 60 | 58s 17c | agility 15, strength 7 |
| 2280 Kam's Walking Stick | 3 | 27 / 22 | 65 / 60 | 1g 20s 71c | intellect 23, spellPower 28 |
| 2292 Necrology Robes | 3 | 25 / 20 | 65 / 60 | 33s 37c | intellect 29, stamina 7 |
| 2299 Burning War Axe | 3 | 33 / 28 | 65 / 60 | 2g 18s 93c |  |
| 2549 Staff of the Shade | 3 | 27 / 22 | 65 / 60 | 1g 25s 41c | spellPower 50 |
| 2551 Boar Bolter | 3 | 32 / 27 | 65 / 60 | 1g 27s 16c | critRating 7 |
| 2559 Ebonstone Staff | 3 | 18 / 13 | 65 / 60 | 54s 8c | stamina 22, spellPower 28 |
| 2564 Elven Spirit Claws | 3 | 50 / 45 | 65 / 60 | 85s 21c | intellect 5, spirit 9, spellPower 19 |
| 2565 Rod of Molten Fire | 3 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 2567 Evocator's Blade | 3 | 23 / 18 | 65 / 60 | 62s 73c | intellect 15, spirit 7 |
| 2721 Holy Shroud | 3 | 32 / 27 | 65 / 60 | 49s 57c | spirit 8, spellPower 25 |
| 2800 Black Velvet Robes | 3 | 26 / 21 | 65 / 60 | 38s 13c | intellect 25, stamina 10 |
| 2802 Blazing Emblem | 3 | 43 / 38 | 65 / 60 | 32s 50c |  |
| 2807 Guillotine Axe | 3 | 23 / 18 | 65 / 60 | 61s 32c | agility 7, strength 7 |
| 2815 Curve-bladed Ripper | 3 | 45 / 40 | 65 / 60 | 2g 47s 98c | strength 10, stamina 6 |
| 2816 Death Speaker Scepter | 3 | 33 / 27 | 65 / 60 | 1g 83s 11c | spirit 3, spellPower 28 |
| 2827 Hamhock's Ham Hacker | 3 | 26 / 21 | 65 / 60 | 91s 59c | agility 8, stamina 8 |
| 2877 Combatant Claymore | 3 | 33 / 28 | 65 / 60 | 2g 13s 12c | spirit 21, stamina 14 |
| 2878 Bearded Boneaxe | 3 | 30 / 25 | 65 / 60 | 1g 28s 59c | agility 7, strength 7 |
| 2879 Antipodean Rod | 3 | 22 / 17 | 65 / 60 | 78s 3c |  |
| 2911 Keller's Girdle | 3 | 23 / 18 | 65 / 60 | 13s 12c | intellect 19, stamina 7 |
| 2912 Claw of the Shadowmancer | 3 | 32 / 27 | 65 / 60 | 1g 68s 29c | intellect 12 |
| 2933 Seal of Wrynn | 3 | 31 / 16 | 65 / 60 | 75s 0c | agility 3, strength 3, intellect 4, spirit 3, stamina 4 |
| 2941 Prison Shank | 3 | 26 / 21 | 65 / 60 | 88s 81c | agility 11, stamina 4 |
| 2942 Iron Knuckles | 3 | 26 / 21 | 65 / 60 | 91s 59c |  |
| 2951 Ring of the Underwood | 3 | 36 / 31 | 65 / 60 | 13s 13c | agility 11, strength 2, stamina 3 |
| 3020 Enduring Cap | 3 | 33 / 28 | 65 / 60 | 66s 40c | intellect 24, spellPower 12 |
| 3021 Ranger Bow | 3 | 25 / 20 | 65 / 60 | 60s 53c | agility 7 |
| 3078 Naga Heartpiercer | 3 | 26 / 21 | 65 / 60 | 69s 44c | agility 7 |
| 3191 Arced War Axe | 3 | 26 / 20 | 65 / 60 | 1g 15s 74c | strength 15, stamina 13 |
| 3194 Black Malice | 3 | 21 / 16 | 65 / 60 | 62s 40c |  |
| 3203 Dense Triangle Mace | 3 | 28 / 23 | 65 / 60 | 1g 35s 92c | strength 14, stamina 14 |
| 3228 Jimmied Handcuffs | 3 | 26 / 21 | 65 / 60 | 27s 47c | strength 5, stamina 11 |
| 3230 Black Wolf Bracers | 3 | 26 / 20 | 65 / 60 | 23s 6c | stamina 14 |
| 3413 Doomspike | 3 | 25 / 20 | 65 / 60 | 80s 74c | strength 7, stamina 7 |
| 3414 Crested Scepter | 3 | 27 / 22 | 65 / 60 | 1g 0s 73c | intellect 5, stamina 12 |
| 3415 Staff of the Friar | 3 | 24 / 19 | 65 / 60 | 89s 97c | intellect 7, spirit 25, stamina 9 |
| 3416 Martyr's Chain | 3 | 26 / 21 | 65 / 60 | 55s 35c | strength 12, stamina 12, parryRating 7 |
| 3417 Onyx Claymore | 3 | 26 / 21 | 65 / 60 | 1g 15s 74c | strength 15, spirit 10, stamina 8 |
| 3432 Unnecessary Big Shanker | 3 | 26 / 21 | 65 / 60 | 1g 20s 33c | strength 13, stamina 16 |
| 3748 Feline Mantle | 3 | 26 / 21 | 65 / 60 | 26s 97c | intellect 19, spirit 11, spellPower 4 |
| 4090 Mug O' Hurt | 3 | 46 / 41 | 65 / 60 | 1g 29s 61c |  |
| 4091 Widowmaker | 3 | 47 / 42 | 65 / 60 | 1g 40s 50c | agility 9, strength 8 |
| 4134 Nimboya's Mystical Staff | 3 | 46 / 30 | 65 / 60 | 6g 74s 86c | intellect 10, spirit 18, spellPower 31 |
| 4197 Berylline Pads | 3 | 36 / 23 | 65 / 60 | 57s 41c | intellect 15, spirit 9, stamina 8 |
| 4438 Pugilist Bracers | 3 | 30 / 25 | 65 / 60 | 42s 33c | strength 11, stamina 4 |
| 4446 Blackvenom Blade | 3 | 26 / 21 | 65 / 60 | 89s 87c | agility 8 |
| 4454 Talon of Vultros | 3 | 26 / 21 | 65 / 60 | 95s 1c | agility 12, spirit 5 |
| 4507 Pit Fighter's Shield | 3 | 42 / 32 | 65 / 60 | 91s 90c | strength 8, stamina 9 |
| 4508 Blood-tinged Armor | 3 | 42 / 32 | 65 / 60 | 86s 48c | strength 12, stamina 18 |
| 4975 Vigilant Buckler | 3 | 39 / 30 | 65 / 60 | 81s 10c | stamina 11, blockRating 6 |
| 5183 Pulsating Hydra Heart | 3 | 20 / 15 | 65 / 60 | 31s 50c | stamina 5 |
| 5187 Rhahk'Zor's Hammer | 3 | 20 / 15 | 65 / 60 | 54s 8c | stamina 25 |
| 5191 Cruel Barb | 3 | 24 / 19 | 65 / 60 | 74s 11c | attackPower 20 |
| 5192 Thief's Blade | 3 | 22 / 17 | 65 / 60 | 54s 9c | agility 13 |
| 5193 Cape of the Brotherhood | 3 | 25 / 20 | 65 / 60 | 23s 51c | agility 11, stamina 5 |
| 5194 Taskmaster Axe | 3 | 23 / 18 | 65 / 60 | 77s 0c | spirit 17, stamina 17 |
| 5195 Gold-flecked Gloves | 3 | 22 / 17 | 65 / 60 | 10s 94c | intellect 13, spellPower 15 |
| 5196 Smite's Reaver | 3 | 22 / 17 | 65 / 60 | 54s 92c | strength 5, stamina 7, hitRating 5 |
| 5197 Cookie's Tenderizer | 3 | 21 / 16 | 65 / 60 | 47s 94c | strength 12 |
| 5198 Cookie's Stirring Rod | 3 | 22 / 17 | 65 / 60 | 41s 51c |  |
| 5199 Smelting Pants | 3 | 21 / 16 | 65 / 60 | 24s 15c | stamina 14, critRating 12 |
| 5200 Impaling Harpoon | 3 | 22 / 20 | 65 / 60 | 69s 69c | agility 25 |
| 5201 Emberstone Staff | 3 | 23 / 18 | 65 / 60 | 79s 5c | intellect 9, spirit 11, stamina 11, spellPower 26 |
| 5202 Corsair's Overshirt | 3 | 24 / 19 | 65 / 60 | 28s 69c | spirit 23, stamina 10 |
| 5243 Firebelcher | 3 | 20 / 15 | 65 / 60 | 32s 81c |  |
| 5254 Rugged Spaulders | 3 | 20 / 15 | 65 / 60 | 15s 45c | agility 18 |
| 5257 Dark Hooded Cape | 3 | 37 / 32 | 65 / 60 | 79s 0c | agility 12, strength 5 |
| 5266 Eye of Adaegus | 3 | 53 / 48 | 65 / 60 | 1g 11s 58c | intellect 6, spirit 12, stamina 5 |
| 5267 Scarlet Kris | 3 | 63 / 58 | 65 / 60 | 4g 48s 91c | agility 10, stamina 10 |
| 5305 Dreadful Blade | 3 | 26 / 21 | 65 / 60 | 91s 59c | strength 7, stamina 7 |
| 5404 Serpent's Shoulders | 3 | 23 / 18 | 65 / 60 | 23s 45c | agility 18 |
| 5422 Brambleweed Leggings | 3 | 20 / 15 | 65 / 60 | 17s 30c | agility 15, spirit 15 |
| 5423 Boahn's Fang | 3 | 20 / 15 | 65 / 60 | 52s 11c | strength 19, critRating 9 |
| 5425 Runescale Girdle | 3 | 20 / 15 | 65 / 60 | 12s 60c | strength 15 |
| 5426 Serpent's Kiss | 3 | 20 / 15 | 65 / 60 | 42s 16c |  |
| 5443 Gold-plated Buckler | 3 | 20 / 15 | 65 / 60 | 26s 68c | agility 4, stamina 11 |
| 5444 Miner's Cape | 3 | 19 / 14 | 65 / 60 | 10s 91c | stamina 14 |
| 5616 Gutwrencher | 3 | 47 / 42 | 65 / 60 | 1g 42s 11c |  |
| 5756 Sliverblade | 3 | 37 / 32 | 65 / 60 | 2g 50s 67c |  |
| 5819 Sunblaze Coif | 3 | 33 / 28 | 65 / 60 | 54s 52c | stamina 13, critRating 13 |
| 5943 Rift Bracers | 3 | 25 / 20 | 65 / 60 | 25s 22c | stamina 14 |
| 5970 Serpent Gloves | 3 | 23 / 18 | 65 / 60 | 12s 56c | intellect 13, spellPower 15 |
| 6087 Chausses of Westfall | 3 | 24 / 14 | 65 / 60 | 43s 20c | strength 17, stamina 8 |
| 6220 Meteor Shard | 3 | 29 / 20 | 65 / 60 | 1g 22s 34c |  |
| 6226 Bloody Apron | 3 | 23 / 18 | 65 / 60 | 26s 72c | stamina 23 |
| 6314 Wolfmaster Cape | 3 | 27 / 20 | 65 / 60 | 30s 45c | agility 8, dodgeRating 10 |
| 6318 Odo's Ley Staff | 3 | 26 / 21 | 65 / 60 | 1g 20s 8c | spirit 25, stamina 11 |
| 6319 Girdle of the Blindwatcher | 3 | 26 / 19 | 65 / 60 | 24s 10c | intellect 13, stamina 11 |
| 6320 Commander's Crest | 3 | 28 / 20 | 65 / 60 | 67s 78c | strength 8, stamina 4, dodgeRating 4 |
| 6321 Silverlaine's Family Seal | 3 | 26 / 21 | 65 / 60 | 33s 0c | strength 10, stamina 4 |
| 6323 Baron's Scepter | 3 | 25 / 20 | 65 / 60 | 78s 35c | strength 12 |
| 6324 Robes of Arugal | 3 | 29 / 20 | 65 / 60 | 47s 32c | intellect 12, spirit 4, stamina 7, spellPower 16 |
| 6327 The Pacifier | 3 | 37 / 32 | 65 / 60 | 3g 20s 60c | strength 21, stamina 8 |
| 6331 Howling Blade | 3 | 36 / 31 | 65 / 60 | 2g 36s 67c |  |
| 6332 Black Pearl Ring | 3 | 22 / 17 | 65 / 60 | 23s 8c | intellect 3, spirit 16, stamina 3 |
| 6340 Fenrus' Hide | 3 | 26 / 20 | 65 / 60 | 31s 50c | agility 9, stamina 7 |
| 6341 Eerie Stable Lantern | 3 | 19 / 14 | 65 / 60 | 13s 33c | stamina 5 |
| 6392 Belt of Arugal | 3 | 29 / 20 | 65 / 60 | 25s 2c | intellect 21, spirit 6, spellPower 4 |
| 6414 Seal of Sylvanas | 3 | 29 / 18 | 65 / 60 | 41s 10c | strength 4, stamina 10 |
| 6440 Brainlash | 3 | 48 / 43 | 65 / 60 | 1g 58s 13c | intellect 24, spirit 8, stamina -16 |
| 6447 Worn Turtle Shell Shield | 3 | 20 / 15 | 65 / 60 | 28s 11c |  |
| 6448 Tail Spike | 3 | 22 / 17 | 65 / 60 | 58s 29c | agility 6, strength 8 |
| 6449 Glowing Lizardscale Cloak | 3 | 22 / 17 | 65 / 60 | 17s 55c | agility 12, stamina 4 |
| 6459 Savage Trodders | 3 | 23 / 18 | 65 / 60 | 28s 5c | stamina 16 |
| 6460 Cobrahn's Grasp | 3 | 24 / 19 | 65 / 60 | 21s 12c | agility 5, strength 13 |
| 6461 Slime-encrusted Pads | 3 | 27 / 20 | 65 / 60 | 29s 77c | manaRegen 26 |
| 6463 Deep Fathom Ring | 3 | 26 / 20 | 65 / 60 | 30s 55c | intellect 5, spirit 10, stamina 5 |
| 6465 Robe of the Moccasin | 3 | 22 / 17 | 65 / 60 | 23s 6c | spirit 12, stamina 12, spellPower 14 |
| 6469 Venomstrike | 3 | 24 / 19 | 65 / 60 | 56s 1c |  |
| 6472 Stinging Viper | 3 | 24 / 19 | 65 / 60 | 75s 47c |  |
| 6473 Armor of the Fang | 3 | 23 / 18 | 65 / 60 | 30s 32c | strength 13, stamina 13 |
| 6504 Wingblade | 3 | 24 / 10 | 65 / 60 | 73s 34c | agility 11, stamina 4 |
| 6505 Crescent Staff | 3 | 24 / 10 | 65 / 60 | 92s 1c | intellect 13, spirit 13, stamina 13 |
| 6622 Sword of Zeal | 3 | 63 / 58 | 65 / 60 | 4g 15s 53c |  |
| 6627 Mutant Scale Breastplate | 3 | 28 / 20 | 65 / 60 | 65s 52c | strength 18, stamina 7 |
| 6629 Sporid Cape | 3 | 23 / 18 | 65 / 60 | 18s 91c | spirit 8, stamina 10 |
| 6630 Seedcloud Buckler | 3 | 25 / 20 | 65 / 60 | 51s 69c | intellect 14, spirit 7 |
| 6631 Living Root | 3 | 25 / 20 | 65 / 60 | 1g 1s 33c | spirit 28, stamina 5, spellPower 25 |
| 6632 Feyscale Cloak | 3 | 20 / 15 | 65 / 60 | 12s 79c | stamina 8, spellPower 11 |
| 6633 Butcher's Slicer | 3 | 23 / 18 | 65 / 60 | 63s 96c | strength 8, stamina 6 |
| 6641 Haunting Blade | 3 | 26 / 20 | 65 / 60 | 1g 10s 26c | attackPower 38 |
| 6642 Phantom Armor | 3 | 25 / 20 | 65 / 60 | 47s 2c | strength 5, stamina 18, critRating 8 |
| 6660 Julie's Dagger | 3 | 55 / 50 | 65 / 60 | 2g 25s 99c |  |
| 6679 Armor Piercer | 3 | 29 / 24 | 65 / 60 | 1g 45s 59c | agility 25 |
| 6681 Thornspike | 3 | 32 / 27 | 65 / 60 | 1g 56s 24c | agility 13 |
| 6682 Death Speaker Robes | 3 | 31 / 26 | 65 / 60 | 57s 3c | intellect 10, spirit 7, stamina 4, critRating 15 |
| 6685 Death Speaker Mantle | 3 | 30 / 25 | 65 / 60 | 39s 33c | intellect 12, spirit 5, spellPower 16 |
| 6686 Tusken Helm | 3 | 33 / 27 | 65 / 60 | 78s 81c | agility 12, strength 12 |
| 6687 Corpsemaker | 3 | 34 / 27 | 65 / 60 | 2g 48s 27c | strength 18, stamina 10 |
| 6688 Whisperwind Headdress | 3 | 32 / 27 | 65 / 60 | 61s 78c | intellect 8, spirit 8, stamina 4, spellPower 17 |
| 6689 Wind Spirit Staff | 3 | 32 / 27 | 65 / 60 | 2g 6s 69c | intellect 9, spirit 28, stamina 6 |
| 6690 Ferine Leggings | 3 | 34 / 29 | 65 / 60 | 1g 0s 39c | agility 13, strength 12 |
| 6691 Swinetusk Shank | 3 | 35 / 30 | 65 / 60 | 2g 21s 67c | spirit 7, stamina 11 |
| 6692 Pronged Reaver | 3 | 36 / 30 | 65 / 60 | 2g 44s 72c | strength 9, spirit 8 |
| 6693 Agamaggan's Clutch | 3 | 36 / 27 | 65 / 60 | 36s 33c | spirit 12, stamina 6 |
| 6694 Heart of Agamaggan | 3 | 36 / 27 | 65 / 60 | 1g 57s 73c | spirit 9, stamina 8 |
| 6695 Stygian Bone Amulet | 3 | 32 / 27 | 65 / 60 | 60s 5c | spirit 12, stamina 6 |
| 6696 Nightstalker Bow | 3 | 32 / 27 | 65 / 60 | 1g 27s 16c | agility 7 |
| 6697 Batwing Mantle | 3 | 32 / 27 | 65 / 60 | 51s 4c | intellect 18, spirit 9, spellPower 7 |
| 6723 Medal of Courage | 3 | 45 / 35 | 65 / 60 | 54s 52c | stamina 9, attackPower 20 |
| 6725 Marbled Buckler | 3 | 36 / 23 | 65 / 60 | 1g 26s 71c | agility 5, strength 5, spirit 5, stamina 5 |
| 6742 Stonefist Girdle | 3 | 36 / 23 | 65 / 60 | 58s 72c | strength 11, stamina 9 |
| 6751 Mourning Shawl | 3 | 30 / 25 | 65 / 60 | 35s 29c | spirit 5, stamina 12 |
| 6752 Lancer Boots | 3 | 30 / 25 | 65 / 60 | 40s 5c | agility 11, stamina 9 |
| 6802 Sword of Omen | 3 | 44 / 30 | 65 / 60 | 54s 52c | agility 3, strength 10, stamina 4 |
| 6803 Prophetic Cane | 3 | 44 / 30 | 65 / 60 | 54s 52c | intellect 13, stamina 5 |
| 6829 Sword of Serenity | 3 | 44 / 34 | 65 / 60 | 54s 52c | spirit 6, stamina 13 |
| 6830 Bonebiter | 3 | 44 / 34 | 65 / 60 | 4g 95s 32c | strength 20, stamina 10 |
| 6831 Black Menace | 3 | 44 / 34 | 65 / 60 | 54s 52c |  |
| 6901 Glowing Thresher Cape | 3 | 29 / 24 | 65 / 60 | 38s 8c | intellect 6, spirit 16 |
| 6902 Bands of Serra'kis | 3 | 27 / 22 | 65 / 60 | 26s 32c | agility 9, strength 6, stamina 3 |
| 6903 Gaze Dreamer Pants | 3 | 28 / 23 | 65 / 60 | 46s 49c | intellect 11, spirit 10, spellPower 19 |
| 6904 Bite of Serra'kis | 3 | 28 / 23 | 65 / 60 | 1g 16s 63c |  |
| 6905 Reef Axe | 3 | 27 / 22 | 65 / 60 | 1g 20s 33c | stamina 13, attackPower 26 |
| 6906 Algae Fists | 3 | 28 / 23 | 65 / 60 | 31s 89c | strength 13, stamina 5 |
| 6907 Tortoise Armor | 3 | 25 / 20 | 65 / 60 | 46s 83c | stamina 23 |
| 6908 Ghamoo-ra's Bind | 3 | 25 / 20 | 65 / 60 | 15s 67c | intellect 7, stamina 7, spellPower 14 |
| 6909 Strike of the Hydra | 3 | 31 / 24 | 65 / 60 | 1g 78s 89c |  |
| 6910 Leech Pants | 3 | 31 / 24 | 65 / 60 | 57s 47c | intellect 9, spirit 28, stamina 2 |
| 6911 Moss Cinch | 3 | 31 / 24 | 65 / 60 | 36s 5c | intellect 17, stamina 8 |
| 6953 Verigan's Fist | 3 | 31 / 20 | 65 / 60 | 1g 86s 49c | strength 3, intellect 6, spirit 12, stamina 7 |
| 7001 Gravestone Scepter | 3 | 29 / 18 | 65 / 60 | 88s 39c | spirit 9 |
| 7002 Arctic Buckler | 3 | 29 / 18 | 65 / 60 | 75s 71c | spirit 13, stamina 5 |
| 7133 Brutal Hauberk | 3 | 30 / 20 | 65 / 60 | 77s 47c | strength 5, stamina 14 |
| 7230 Smite's Mighty Hammer | 3 | 23 / 18 | 65 / 60 | 77s 58c | agility 7, strength 20 |
| 7513 Ragefire Wand | 3 | 40 / 30 | 65 / 60 | 1g 2s 31c | intellect 7 |
| 7514 Icefury Wand | 3 | 40 / 30 | 65 / 60 | 1g 2s 70c | intellect 7 |
| 7515 Celestial Orb | 3 | 40 / 35 | 65 / 60 | 54s 52c | intellect 8 |
| 7673 Talvash's Enhancing Necklace | 3 | 47 / 37 | 65 / 60 | 54s 52c | intellect 1, spirit 10, stamina 10 |
| 7682 Torturing Poker | 3 | 34 / 29 | 65 / 60 | 1g 91s 96c |  |
| 7683 Bloody Brass Knuckles | 3 | 34 / 29 | 65 / 60 | 1g 97s 92c | strength 12 |
| 7684 Bloodmage Mantle | 3 | 35 / 30 | 65 / 60 | 65s 55c | intellect 11, spirit 5, critRating 14 |
| 7685 Orb of the Forgotten Seer | 3 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7686 Ironspine's Eye | 3 | 35 / 30 | 65 / 60 | 86s 18c | agility 10, strength 5 |
| 7687 Ironspine's Fist | 3 | 35 / 30 | 65 / 60 | 2g 20s 91c | strength 12 |
| 7688 Ironspine's Ribcage | 3 | 35 / 30 | 65 / 60 | 1g 33s 1c | agility 4, strength 7, stamina 20 |
| 7689 Morbid Dawn | 3 | 35 / 30 | 65 / 60 | 2g 78s 11c | strength 12, stamina 18 |
| 7690 Ebon Vise | 3 | 35 / 30 | 65 / 60 | 55s 82c | agility 7, strength 5, stamina 10 |
| 7691 Embalmed Shroud | 3 | 35 / 30 | 65 / 60 | 67s 23c | intellect 13, stamina 8, spellPower 16 |
| 7708 Necrotic Wand | 3 | 35 / 30 | 65 / 60 | 1g 66s 25c |  |
| 7709 Blighted Leggings | 3 | 35 / 30 | 65 / 60 | 54s 52c | stamina 9, spellPower 25 |
| 7710 Loksey's Training Stick | 3 | 36 / 31 | 65 / 60 | 3g 7s 0c | attackPower 40 |
| 7711 Robe of Doan | 3 | 38 / 33 | 65 / 60 | 35s 14c | spirit 17, stamina 5, spellPower 18 |
| 7712 Mantle of Doan | 3 | 38 / 33 | 65 / 60 | 26s 45c | intellect 12, spirit 9, hitRating 12 |
| 7713 Illusionary Rod | 3 | 39 / 34 | 65 / 60 | 1g 19s 43c | intellect 19, stamina 9, critRating 13 |
| 7714 Hypnotic Blade | 3 | 39 / 34 | 65 / 60 | 95s 88c | intellect 12, spirit 4, spellPower 23 |
| 7717 Ravager | 3 | 42 / 37 | 65 / 60 | 2g 64s 74c |  |
| 7718 Herod's Shoulder | 3 | 42 / 37 | 65 / 60 | 1g 71s 70c | strength 6, stamina 16 |
| 7719 Raging Berserker's Helm | 3 | 42 / 37 | 65 / 60 | 1g 71s 58c | strength 13, stamina 8, critRating 14 |
| 7720 Whitemane's Chapeau | 3 | 44 / 39 | 65 / 60 | 1g 33s 92c | intellect 13, spirit 15, stamina 10 |
| 7721 Hand of Righteousness | 3 | 44 / 39 | 65 / 60 | 2g 32s 79c | spirit 13, spellPower 24 |
| 7722 Triune Amulet | 3 | 44 / 39 | 65 / 60 | 1g 85s 90c | intellect 7, spirit 7, stamina 7 |
| 7723 Mograine's Might | 3 | 44 / 39 | 65 / 60 | 2g 93s 12c | stamina 18, hitRating 17 |
| 7724 Gauntlets of Divinity | 3 | 44 / 39 | 65 / 60 | 54s 52c | stamina 7, attackPower 32 |
| 7726 Aegis of the Scarlet Commander | 3 | 44 / 39 | 65 / 60 | 2g 92s 3c | strength 7, stamina 8, defenseRating 7 |
| 7727 Watchman Pauldrons | 3 | 32 / 27 | 65 / 60 | 62s 22c | agility 5, strength 4, stamina 15 |
| 7728 Beguiler Robes | 3 | 34 / 29 | 65 / 60 | 80s 60c | intellect 18, spirit 12, stamina 10 |
| 7729 Chesterfall Musket | 3 | 33 / 28 | 65 / 60 | 1g 37s 87c | attackPower 11 |
| 7730 Cobalt Crusher | 3 | 34 / 29 | 65 / 60 | 2g 53s 67c |  |
| 7731 Ghostshard Talisman | 3 | 35 / 30 | 65 / 60 | 54s 52c | stamina 11, spellPower 6 |
| 7734 Six Demon Bag | 3 | 51 / 46 | 65 / 60 | 1g 54s 95c |  |
| 7736 Fight Club | 3 | 39 / 34 | 65 / 60 | 2g 99s 28c | strength 8, stamina 8 |
| 7752 Dreamslayer | 3 | 33 / 28 | 65 / 60 | 1g 72s 58c | strength 11, spirit 5 |
| 7753 Bloodspiller | 3 | 32 / 27 | 65 / 60 | 1g 96s 86c |  |
| 7754 Harbinger Boots | 3 | 30 / 25 | 65 / 60 | 49s 0c | agility 4, strength 3, stamina 15 |
| 7755 Flintrock Shoulders | 3 | 38 / 33 | 65 / 60 | 1g 3s 51c | agility 10, strength 5, stamina 10 |
| 7756 Dog Training Gloves | 3 | 34 / 29 | 65 / 60 | 48s 18c | agility 10, strength 10 |
| 7757 Windweaver Staff | 3 | 37 / 32 | 65 / 60 | 3g 21s 88c | intellect 22, stamina 10, spellPower 31 |
| 7758 Ruthless Shiv | 3 | 39 / 34 | 65 / 60 | 2g 38s 52c | strength 20, stamina 9 |
| 7759 Archon Chestpiece | 3 | 38 / 33 | 65 / 60 | 1g 68s 10c | strength 12, stamina 12, critRating 8 |
| 7760 Warchief Kilt | 3 | 39 / 34 | 65 / 60 | 1g 51s 86c | intellect 8, spirit 25, spellPower 8 |
| 7761 Steelclaw Reaver | 3 | 38 / 33 | 65 / 60 | 2g 82s 27c | agility 4, stamina 12 |
| 7786 Headsplitter | 3 | 30 / 25 | 65 / 60 | 1g 40s 14c | strength 6, stamina 9 |
| 7787 Resplendent Guardian | 3 | 31 / 26 | 65 / 60 | 99s 1c | stamina 10, blockRating 7 |
| 7888 Jarkal's Enhancing Necklace | 3 | 47 / 37 | 65 / 60 | 54s 52c | intellect 1, spirit 10, stamina 10 |
| 7997 Red Defias Mask | 3 | 15 / 0 | 65 / 60 | 2s 3c |  |
| 8006 The Ziggler | 3 | 39 / 34 | 65 / 60 | 3g 11s 81c |  |
| 8190 Hanzo Sword | 3 | 55 / 50 | 65 / 60 | 2g 33s 4c |  |
| 8223 Blade of the Basilisk | 3 | 37 / 32 | 65 / 60 | 2g 51s 67c |  |
| 8225 Tainted Pierce | 3 | 36 / 31 | 65 / 60 | 2g 30s 56c |  |
| 8226 The Butcher | 3 | 31 / 26 | 65 / 60 | 1g 43s 69c | agility 9, stamina 7 |
| 9359 Wirt's Third Leg | 3 | 45 / 40 | 65 / 60 | 2g 45s 47c | agility 12, stamina 5 |
| 9375 Expert Goldminer's Helmet | 3 | 38 / 33 | 65 / 60 | 1g 5s 51c | agility 6, stamina 7, expertiseRating 19 |
| 9378 Shovelphlange's Mining Axe | 3 | 38 / 33 | 65 / 60 | 2g 84s 51c | strength 7, attackPower 12 |
| 9379 Sang'thraze the Deflector | 3 | 49 / 44 | 65 / 60 | 1g 64s 90c | parryRating 20 |
| 9381 Earthen Rod | 3 | 38 / 33 | 65 / 60 | 2g 15s 72c |  |
| 9383 Obsidian Cleaver | 3 | 40 / 35 | 65 / 60 | 2g 56s 15c | agility 6, strength 7, stamina 22 |
| 9384 Stonevault Shiv | 3 | 36 / 31 | 65 / 60 | 2g 44s 74c | agility 11, stamina 5 |
| 9385 Archaic Defender | 3 | 36 / 31 | 65 / 60 | 3g 7s 3c | defenseRating 28 |
| 9386 Excavator's Brand | 3 | 36 / 31 | 65 / 60 | 2g 46s 48c |  |
| 9387 Revelosh's Boots | 3 | 41 / 40 | 65 / 60 | 54s 52c | stamina 10 |
| 9388 Revelosh's Armguards | 3 | 40 / 35 | 65 / 60 | 54s 52c | stamina 8 |
| 9389 Revelosh's Spaulders | 3 | 41 / 36 | 65 / 60 | 54s 52c | stamina 10 |
| 9390 Revelosh's Gloves | 3 | 40 / 35 | 65 / 60 | 54s 52c | stamina 10 |
| 9391 The Shoveler | 3 | 37 / 32 | 65 / 60 | 3g 20s 79c | stamina 16, attackPower 22 |
| 9392 Annealed Blade | 3 | 40 / 35 | 65 / 60 | 3g 24s 51c | strength 8, stamina 8 |
| 9393 Beacon of Hope | 3 | 38 / 33 | 65 / 60 | 1g 57s 65c | spirit 7 |
| 9394 Horned Viking Helmet | 3 | 42 / 40 | 65 / 60 | 59s 94c | agility 10, stamina 15 |
| 9395 Gloves of Old | 3 | 34 / 29 | 65 / 60 | 39s 14c | intellect 8, spirit 19 |
| 9396 Legguards of the Vault | 3 | 39 / 34 | 65 / 60 | 1g 82s 98c | agility 5, stamina 13, hitRating 5, attackPower 26 |
| 9397 Energy Cloak | 3 | 39 / 34 | 65 / 60 | 91s 82c | spirit 12 |
| 9398 Worn Running Boots | 3 | 40 / 35 | 65 / 60 | 37s 33c | agility 12, stamina 10 |
| 9400 Baelog's Shortbow | 3 | 41 / 36 | 65 / 60 | 81s 22c | hitRating 9 |
| 9401 Nordic Longshank | 3 | 43 / 38 | 65 / 60 | 1g 26s 76c | agility 10, stamina 6 |
| 9402 Earthborn Kilt | 3 | 60 / 55 | 65 / 60 | 1g 58s 18c | spirit 29, stamina 12 |
| 9403 Battered Viking Shield | 3 | 40 / 35 | 65 / 60 | 66s 56c | stamina 10, defenseRating 7 |
| 9404 Olaf's All Purpose Shield | 3 | 42 / 37 | 65 / 60 | 70s 49c | stamina 11 |
| 9405 Girdle of Golem Strength | 3 | 33 / 28 | 65 / 60 | 51s 39c | strength 13, defenseRating 6 |
| 9406 Spirewind Fetter | 3 | 35 / 30 | 65 / 60 | 1g 4s 4c | strength 8, intellect 14, stamina 13 |
| 9407 Stoneweaver Leggings | 3 | 40 / 35 | 65 / 60 | 1g 27s 36c | spirit 17, stamina 10, spellPower 10 |
| 9408 Ironshod Bludgeon | 3 | 42 / 37 | 65 / 60 | 2g 60s 79c | strength 21, stamina 8 |
| 9409 Ironaya's Bracers | 3 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 9410 Cragfists | 3 | 45 / 40 | 65 / 60 | 54s 52c | defenseRating 10 |
| 9411 Rockshard Pauldrons | 3 | 45 / 40 | 65 / 60 | 2g 14s 68c | intellect 2, stamina 9, attackPower 28 |
| 9412 Galgann's Fireblaster | 3 | 47 / 40 | 65 / 60 | 2g 9s 15c |  |
| 9413 The Rockpounder | 3 | 49 / 40 | 65 / 60 | 4g 4s 38c | strength 5, critRating 28 |
| 9414 Oilskin Leggings | 3 | 46 / 40 | 65 / 60 | 2g 59s 37c | agility 18, stamina 17 |
| 9415 Grimlok's Tribal Vestments | 3 | 47 / 40 | 65 / 60 | 2g 24s 93c | intellect 5, spirit 14, stamina 10, spellPower 15 |
| 9416 Grimlok's Charge | 3 | 47 / 40 | 65 / 60 | 3g 53s 83c | agility 15, stamina 15, attackPower 20 |
| 9418 Stoneslayer | 3 | 49 / 40 | 65 / 60 | 4g 11s 90c |  |
| 9419 Galgann's Firehammer | 3 | 46 / 40 | 65 / 60 | 2g 71s 99c | stamina 9 |
| 9420 Adventurer's Pith Helmet | 3 | 37 / 32 | 65 / 60 | 1g 2s 9c | agility 9, stamina 14, critRating 7 |
| 9422 Shadowforge Bushmaster | 3 | 43 / 38 | 65 / 60 | 3g 26s 31c | agility 8 |
| 9423 The Jackhammer | 3 | 45 / 40 | 65 / 60 | 3g 19s 29c |  |
| 9424 Ginn-su Sword | 3 | 41 / 36 | 65 / 60 | 3g 39s 86c | agility 11, strength 5 |
| 9425 Pendulum of Doom | 3 | 44 / 39 | 65 / 60 | 2g 79s 11c |  |
| 9426 Monolithic Bow | 3 | 41 / 36 | 65 / 60 | 2g 56s 88c | agility 3, attackPower 12 |
| 9427 Stonevault Bonebreaker | 3 | 42 / 37 | 65 / 60 | 2g 7s 79c | agility 5, strength 10 |
| 9428 Unearthed Bands | 3 | 35 / 30 | 65 / 60 | 52s 41c | attackPower 11 |
| 9429 Miner's Hat of the Deep | 3 | 44 / 39 | 65 / 60 | 1g 30s 92c | intellect 11, spirit 4, stamina 7, spellPower 20 |
| 9430 Spaulders of a Lost Age | 3 | 45 / 40 | 65 / 60 | 57s 20c | stamina 19, manaRegen 6 |
| 9431 Papal Fez | 3 | 43 / 38 | 65 / 60 | 1g 22s 14c | intellect 17, spirit 10, spellPower 14 |
| 9432 Skullplate Bracers | 3 | 42 / 40 | 65 / 60 | 1g 33s 19c | strength 5, stamina 9, critRating 5 |
| 9433 Forgotten Wraps | 3 | 46 / 41 | 65 / 60 | 54s 52c | intellect 16, stamina 5, spellPower 5 |
| 9434 Elemental Raiment | 3 | 41 / 36 | 65 / 60 | 54s 52c | spellPower 33 |
| 9435 Reticulated Bone Gauntlets | 3 | 36 / 31 | 65 / 60 | 72s 92c | strength 14, stamina 5 |
| 9444 Techbot CPU Shell | 3 | 26 / 21 | 65 / 60 | 28s 1c |  |
| 9445 Grubbis Paws | 3 | 34 / 29 | 65 / 60 | 56s 52c | agility 5, strength 7, stamina 10 |
| 9446 Electrocutioner Leg | 3 | 34 / 28 | 65 / 60 | 1g 89s 10c |  |
| 9447 Electrocutioner Lagnut | 3 | 34 / 28 | 65 / 60 | 64s 75c | spirit 13, stamina 6 |
| 9448 Spidertank Oilrag | 3 | 33 / 28 | 65 / 60 | 34s 65c | stamina 11, manaRegen 8 |
| 9449 Manual Crowd Pummeler | 3 | 34 / 28 | 65 / 60 | 2g 39s 12c | agility 5, strength 16 |
| 9450 Gnomebot Operating Boots | 3 | 33 / 28 | 65 / 60 | 65s 46c | intellect 5, stamina 13, manaRegen 8 |
| 9452 Hydrocane | 3 | 32 / 27 | 65 / 60 | 2g 5s 26c |  |
| 9453 Toxic Revenger | 3 | 32 / 27 | 65 / 60 | 1g 64s 81c |  |
| 9454 Acidic Walkers | 3 | 32 / 27 | 65 / 60 | 49s 62c | intellect 15, spirit 7, spellPower 9 |
| 9455 Emissary Cuffs | 3 | 33 / 28 | 65 / 60 | 45s 65c |  |
| 9456 Glass Shooter | 3 | 35 / 30 | 65 / 60 | 1g 66s 31c | intellect 8, spirit 5 |
| 9457 Royal Diplomatic Scepter | 3 | 35 / 30 | 65 / 60 | 2g 22s 56c | spirit 15, stamina 4 |
| 9458 Thermaplugg's Central Core | 3 | 37 / 28 | 65 / 60 | 1g 72s 95c | spirit 11 |
| 9459 Thermaplugg's Left Arm | 3 | 37 / 28 | 65 / 60 | 3g 39s 1c | strength 21, stamina 8 |
| 9461 Charged Gear | 3 | 37 / 28 | 65 / 60 | 91s 73c |  |
| 9465 Digmaster 5000 | 3 | 45 / 40 | 65 / 60 | 2g 32s 74c | agility 9 |
| 9467 Gahz'rilla Fang | 3 | 47 / 42 | 65 / 60 | 1g 40s 12c |  |
| 9469 Gahz'rilla Scale Armor | 3 | 48 / 43 | 65 / 60 | 54s 52c | stamina 17, manaRegen 19 |
| 9470 Bad Mojo Mask | 3 | 49 / 44 | 65 / 60 | 98s 23c | intellect 13, spellPower 27 |
| 9473 Jinxed Hoodoo Skin | 3 | 49 / 44 | 65 / 60 | 1g 65s 52c | intellect 8, stamina 10, spellPower 24 |
| 9474 Jinxed Hoodoo Kilt | 3 | 49 / 44 | 65 / 60 | 1g 66s 13c | intellect 28, spellPower 13 |
| 9475 Diabolic Skiver | 3 | 49 / 44 | 65 / 60 | 2g 8s 42c |  |
| 9476 Big Bad Pauldrons | 3 | 50 / 45 | 65 / 60 | 93s 81c | strength 12, stamina 12, critRating 8 |
| 9477 The Chief's Enforcer | 3 | 50 / 45 | 65 / 60 | 2g 24s 60c |  |
| 9478 Ripsaw | 3 | 50 / 45 | 65 / 60 | 1g 80s 33c |  |
| 9479 Embrace of the Lycan | 3 | 50 / 45 | 65 / 60 | 1g 35s 74c | strength 8, stamina 16, critRating 5, attackPower 32 |
| 9480 Eyegouger | 3 | 48 / 43 | 65 / 60 | 1g 98s 28c | agility 23, strength 10 |
| 9481 The Minotaur | 3 | 49 / 44 | 65 / 60 | 2g 12s 92c | strength 8, spirit 5, stamina 24 |
| 9482 Witch Doctor's Cane | 3 | 47 / 42 | 65 / 60 | 1g 84s 91c | spirit 15, spellPower 44 |
| 9483 Flaming Incinerator | 3 | 49 / 44 | 65 / 60 | 1g 19s 62c |  |
| 9484 Spellshock Leggings | 3 | 50 / 45 | 65 / 60 | 1g 37s 3c | intellect 11, stamina 9, spellPower 23 |
| 9485 Vibroblade | 3 | 30 / 25 | 65 / 60 | 1g 32s 21c |  |
| 9486 Supercharger Battle Axe | 3 | 28 / 23 | 65 / 60 | 1g 37s 9c |  |
| 9487 Hi-tech Supergun | 3 | 29 / 24 | 65 / 60 | 90s 82c | intellect 3, spellPower 9 |
| 9488 Oscillating Power Hammer | 3 | 28 / 23 | 65 / 60 | 1g 10s 49c | strength 12, stamina 2 |
| 9489 Gyromatic Icemaker | 3 | 31 / 26 | 65 / 60 | 92s 25c |  |
| 9490 Gizmotron Megachopper | 3 | 29 / 24 | 65 / 60 | 1g 53s 5c | agility 7, strength 20 |
| 9491 Hotshot Pilot's Gloves | 3 | 32 / 27 | 65 / 60 | 32s 71c | intellect 10, spirit 6, stamina 6, spellPower 5 |
| 9492 Electromagnetic Gigaflux Reactivator | 3 | 37 / 28 | 65 / 60 | 79s 31c | intellect 15, spirit 12 |
| 9508 Mechbuilder's Overalls | 3 | 31 / 26 | 65 / 60 | 54s 52c | intellect 27, stamina 9 |
| 9509 Petrolspill Leggings | 3 | 30 / 25 | 65 / 60 | 67s 9c | agility 18, stamina 8 |
| 9510 Caverndeep Trudgers | 3 | 32 / 27 | 65 / 60 | 73s 65c | agility 5, strength 5, stamina 12 |
| 9511 Bloodletter Scalpel | 3 | 46 / 41 | 65 / 60 | 1g 31s 63c |  |
| 9512 Blackmetal Cape | 3 | 46 / 41 | 65 / 60 | 79s 27c | agility 13, stamina 5 |
| 9517 Celestial Stave | 3 | 40 / 35 | 65 / 60 | 54s 52c | intellect 16, spellPower 42 |
| 9533 Masons Fraternity Ring | 3 | 47 / 40 | 65 / 60 | 54s 52c | agility 13, stamina 5 |
| 9534 Engineer's Guild Headpiece | 3 | 47 / 40 | 65 / 60 | 59s 16c | intellect 29, spirit 10 |
| 9538 Talvash's Gold Ring | 3 | 35 / 28 | 65 / 60 | 63s 77c | spirit 5, stamina 11 |
| 9588 Nogg's Gold Ring | 3 | 35 / 28 | 65 / 60 | 63s 77c | spirit 5, stamina 11 |
| 9623 Civinad Robes | 3 | 37 / 25 | 65 / 60 | 69s 22c | spirit 25, stamina 10 |
| 9624 Triprunner Dungarees | 3 | 37 / 25 | 65 / 60 | 86s 88c | agility 20, strength 3, stamina 7 |
| 9625 Dual Reinforced Leggings | 3 | 37 / 25 | 65 / 60 | 1g 4s 63c | defenseRating 24 |
| 9639 The Hand of Antu'sul | 3 | 48 / 43 | 65 / 60 | 1g 50s 70c |  |
| 9640 Vice Grips | 3 | 48 / 43 | 65 / 60 | 54s 52c | attackPower 14 |
| 9641 Lifeblood Amulet | 3 | 48 / 43 | 65 / 60 | 54s 52c | stamina 13, spellPower 6 |
| 9651 Gryphon Rider's Stormhammer | 3 | 53 / 40 | 65 / 60 | 5g 38s 21c | strength 9 |
| 9652 Gryphon Rider's Leggings | 3 | 53 / 40 | 65 / 60 | 54s 52c | agility 20, strength 20 |
| 9683 Strength of the Treant | 3 | 51 / 40 | 65 / 60 | 6g 42s 97c | intellect 29, stamina 13 |
| 9684 Force of the Hippogryph | 3 | 51 / 40 | 65 / 60 | 5g 16s 18c | agility 15 |
| 9686 Spirit of the Faerie Dragon | 3 | 51 / 40 | 65 / 60 | 5g 19s 91c | stamina 15 |
| 10298 Gnomeregan Band | 3 | 30 / 25 | 65 / 60 | 24s 88c |  |
| 10299 Gnomeregan Amulet | 3 | 31 / 26 | 65 / 60 | 54s 52c |  |
| 10328 Scarlet Chestpiece | 3 | 39 / 34 | 65 / 60 | 1g 74s 82c | strength 8, stamina 20 |
| 10330 Scarlet Leggings | 3 | 43 / 38 | 65 / 60 | 2g 39s 70c | strength 20, stamina 10 |
| 10332 Scarlet Boots | 3 | 35 / 30 | 65 / 60 | 94s 76c | agility 6, stamina 14 |
| 10399 Blackened Defias Armor | 3 | 24 / 19 | 65 / 60 | 36s 68c | agility 5, strength 7, stamina 18 |
| 10400 Blackened Defias Leggings | 3 | 18 / 13 | 65 / 60 | 14s 9c | agility 12, strength 12 |
| 10401 Blackened Defias Gloves | 3 | 18 / 13 | 65 / 60 | 6s 40c | strength 14, stamina 5 |
| 10402 Blackened Defias Boots | 3 | 18 / 13 | 65 / 60 | 9s 63c | agility 12, stamina 8 |
| 10403 Blackened Defias Belt | 3 | 22 / 17 | 65 / 60 | 13s 53c | attackPower 25 |
| 10410 Leggings of the Fang | 3 | 23 / 18 | 65 / 60 | 31s 40c | agility 14, strength 8, stamina 6 |
| 10411 Footpads of the Fang | 3 | 23 / 18 | 65 / 60 | 23s 64c | agility 10, stamina 10 |
| 10412 Belt of the Fang | 3 | 21 / 16 | 65 / 60 | 12s 17c | agility 9, stamina 11 |
| 10413 Gloves of the Fang | 3 | 19 / 14 | 65 / 60 | 9s 24c | agility 10, strength 9 |
| 10567 Quillshooter | 3 | 38 / 33 | 65 / 60 | 2g 18s 15c |  |
| 10570 Manslayer | 3 | 39 / 34 | 65 / 60 | 2g 51s 19c | stamina 8, attackPower 38 |
| 10571 Ebony Boneclub | 3 | 37 / 32 | 65 / 60 | 2g 73s 18c | strength 12 |
| 10572 Freezing Shard | 3 | 39 / 34 | 65 / 60 | 2g 39s 80c | spellPower 10 |
| 10573 Boneslasher | 3 | 37 / 32 | 65 / 60 | 3g 43s 87c | agility 6, strength 18, stamina 8 |
| 10574 Corpseshroud | 3 | 40 / 35 | 65 / 60 | 94s 40c | intellect 26, spirit 8, spellPower 8 |
| 10578 Thoughtcast Boots | 3 | 38 / 33 | 65 / 60 | 84s 43c | intellect 8, spirit 18, stamina 4 |
| 10581 Death's Head Vestment | 3 | 40 / 35 | 65 / 60 | 1g 32s 77c | intellect 9, spirit 15, stamina 14 |
| 10582 Briar Tredders | 3 | 36 / 31 | 65 / 60 | 90s 16c | intellect 12, spirit 11, spellPower 8 |
| 10583 Quillward Harness | 3 | 39 / 34 | 65 / 60 | 1g 54s 78c | agility 20, strength 8 |
| 10584 Stormgale Fists | 3 | 36 / 31 | 65 / 60 | 72s 65c | strength 11, stamina 3, critRating 8 |
| 10623 Winter's Bite | 3 | 48 / 43 | 65 / 60 | 1g 54s 68c |  |
| 10624 Stinging Bow | 3 | 47 / 42 | 65 / 60 | 1g 7s 81c | agility 3, attackPower 14 |
| 10625 Stealthblade | 3 | 49 / 44 | 65 / 60 | 1g 71s 4c |  |
| 10626 Ragehammer | 3 | 50 / 45 | 65 / 60 | 2g 29s 58c |  |
| 10627 Bludgeon of the Grinning Dog | 3 | 47 / 42 | 65 / 60 | 1g 68s 59c |  |
| 10628 Deathblow | 3 | 48 / 43 | 65 / 60 | 1g 82s 78c |  |
| 10629 Mistwalker Boots | 3 | 50 / 45 | 65 / 60 | 1g 0s 83c | intellect 8, spirit 12, spellPower 14 |
| 10630 Soulcatcher Halo | 3 | 51 / 46 | 65 / 60 | 1g 8s 30c | intellect 17, stamina 10, spellPower 20 |
| 10631 Murkwater Gauntlets | 3 | 46 / 41 | 65 / 60 | 76s 9c | intellect 4, stamina 12, attackPower 26 |
| 10632 Slimescale Bracers | 3 | 49 / 44 | 65 / 60 | 95s 31c | intellect 7, stamina 7, manaRegen 11 |
| 10633 Silvershell Leggings | 3 | 51 / 46 | 65 / 60 | 1g 27s 80c | agility 10, strength 20, stamina 12 |
| 10634 Mindseye Circle | 3 | 46 / 41 | 65 / 60 | 1g 8s 13c | intellect 8, stamina 5, spellPower 9 |
| 10652 Will of the Mountain Giant | 3 | 51 / 40 | 65 / 60 | 6g 8s 5c | strength 20, stamina 19 |
| 10711 Dragon's Blood Necklace | 3 | 44 / 30 | 65 / 60 | 69s 93c | spirit 5, stamina 12 |
| 10749 Avenguard Helm | 3 | 54 / 40 | 65 / 60 | 54s 52c | agility 5, spirit 10, stamina 25 |
| 10750 Lifeforce Dirk | 3 | 54 / 40 | 65 / 60 | 5g 90s 41c | stamina 15 |
| 10751 Gemburst Circlet | 3 | 54 / 40 | 65 / 60 | 71s 13c | intellect 15, spirit 18, stamina 9, spellPower 6 |
| 10758 X'caliboar | 3 | 42 / 35 | 65 / 60 | 3g 5s 39c | strength 21, stamina 8 |
| 10760 Swine Fists | 3 | 39 / 34 | 65 / 60 | 72s 85c | agility 10, strength 11 |
| 10761 Coldrage Dagger | 3 | 44 / 37 | 65 / 60 | 2g 40s 53c |  |
| 10762 Robes of the Lich | 3 | 44 / 37 | 65 / 60 | 1g 72s 60c | intellect 11, stamina 13, critRating 14 |
| 10763 Icemetal Barbute | 3 | 44 / 40 | 65 / 60 | 2g 26s 98c | agility 7, strength 15, stamina 10 |
| 10764 Deathchill Armor | 3 | 44 / 37 | 65 / 60 | 2g 60s 87c | intellect 18, stamina 6, manaRegen 20 |
| 10765 Bonefingers | 3 | 43 / 37 | 65 / 60 | 1g 1s 3c | intellect 11, stamina 11, manaRegen 6 |
| 10766 Plaguerot Sprig | 3 | 40 / 35 | 65 / 60 | 2g 41s 52c | spellPower 10 |
| 10767 Savage Boar's Guard | 3 | 42 / 37 | 65 / 60 | 2g 41s 31c | strength 11, stamina 6 |
| 10768 Boar Champion's Belt | 3 | 42 / 37 | 65 / 60 | 1g 13s 53c | strength 15, stamina 6 |
| 10769 Glowing Eye of Mordresh | 3 | 41 / 36 | 65 / 60 | 54s 52c | critRating 11, spellPower 6 |
| 10770 Mordresh's Lifeless Skull | 3 | 41 / 36 | 65 / 60 | 54s 52c | stamina 6 |
| 10771 Deathmage Sash | 3 | 41 / 36 | 65 / 60 | 72s 77c | intellect 11, stamina 6, spellPower 12 |
| 10772 Glutton's Cleaver | 3 | 41 / 36 | 65 / 60 | 2g 12s 53c |  |
| 10774 Fleshhide Shoulders | 3 | 42 / 37 | 65 / 60 | 1g 48s 94c | agility 6, strength 5, stamina 15 |
| 10775 Carapace of Tuten'kash | 3 | 42 / 40 | 65 / 60 | 2g 79s 3c | agility 8, strength 10, stamina 15 |
| 10776 Silky Spider Cape | 3 | 42 / 35 | 65 / 60 | 1g 20s 0c | spirit 6, stamina 13 |
| 10777 Arachnid Gloves | 3 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 10783 Atal'ai Spaulders | 3 | 52 / 47 | 65 / 60 | 1g 43s 46c |  |
| 10784 Atal'ai Breastplate | 3 | 52 / 47 | 65 / 60 | 1g 15s 21c | attackPower 22 |
| 10785 Atal'ai Leggings | 3 | 52 / 47 | 65 / 60 | 99s 1c | stamina 17 |
| 10786 Atal'ai Boots | 3 | 52 / 47 | 65 / 60 | 89s 83c | stamina 11 |
| 10787 Atal'ai Gloves | 3 | 52 / 47 | 65 / 60 | 79s 79c | spellPower 13 |
| 10788 Atal'ai Girdle | 3 | 52 / 47 | 65 / 60 | 1g 40s 94c | stamina 11 |
| 10795 Drakeclaw Band | 3 | 54 / 49 | 65 / 60 | 55s 43c | defenseRating 8 |
| 10796 Drakestone | 3 | 54 / 49 | 65 / 60 | 89s 83c |  |
| 10797 Firebreather | 3 | 53 / 48 | 65 / 60 | 2g 19s 19c |  |
| 10798 Atal'alarion's Tusk Ring | 3 | 51 / 46 | 65 / 60 | 1g 37s 81c | strength 18, stamina 8 |
| 10799 Headspike | 3 | 51 / 46 | 65 / 60 | 2g 45s 55c | strength 15, stamina 18 |
| 10800 Darkwater Bracers | 3 | 52 / 47 | 65 / 60 | 94s 53c | agility 8 |
| 10801 Slitherscale Boots | 3 | 52 / 47 | 65 / 60 | 1g 46s 30c | intellect 5, manaRegen 12, spellPower 23 |
| 10802 Wingveil Cloak | 3 | 52 / 47 | 65 / 60 | 1g 17s 47c | spirit 12, spellPower 12 |
| 10803 Blade of the Wretched | 3 | 54 / 49 | 65 / 60 | 2g 20s 81c | attackPower 16 |
| 10804 Fist of the Damned | 3 | 54 / 49 | 65 / 60 | 2g 21s 64c | strength 9 |
| 10805 Eater of the Dead | 3 | 54 / 49 | 65 / 60 | 2g 22s 46c | stamina 10 |
| 10806 Vestments of the Atal'ai Prophet | 3 | 55 / 50 | 65 / 60 | 94s 67c | intellect 10, spirit 18, critRating 18 |
| 10807 Kilt of the Atal'ai Prophet | 3 | 55 / 50 | 65 / 60 | 95s 2c | intellect 4, spirit 18, stamina 9, spellPower 21 |
| 10808 Gloves of the Atal'ai Prophet | 3 | 55 / 50 | 65 / 60 | 95s 37c | spirit 5, stamina 6, spellPower 23 |
| 10823 Vanquisher's Sword | 3 | 44 / 33 | 65 / 60 | 54s 52c | attackPower 28 |
| 10824 Amberglow Talisman | 3 | 44 / 33 | 65 / 60 | 54s 52c | agility 1, spirit 11, stamina 8 |
| 10828 Dire Nail | 3 | 56 / 50 | 65 / 60 | 3g 36s 90c | stamina 7 |
| 10829 The Dragon's Eye | 3 | 56 / 50 | 65 / 60 | 1g 6s 80c | spirit 10, stamina 6, spellPower 12 |
| 10833 Horns of Eranikus | 3 | 56 / 50 | 65 / 60 | 1g 7s 47c | intellect 12, stamina 18, manaRegen 9 |
| 10835 Crest of Supremacy | 3 | 56 / 50 | 65 / 60 | 1g 54s 3c | intellect 11, stamina 10, manaRegen 5 |
| 10836 Rod of Corrosion | 3 | 56 / 50 | 65 / 60 | 2g 41s 58c | critRating 10 |
| 10837 Tooth of Eranikus | 3 | 56 / 50 | 65 / 60 | 3g 23s 34c | strength 7, hitRating 12 |
| 10838 Might of Hakkar | 3 | 54 / 49 | 65 / 60 | 2g 16s 66c | strength 11, stamina 5 |
| 10842 Windscale Sarong | 3 | 54 / 49 | 65 / 60 | 1g 9s 97c | intellect 9, spirit 7, stamina 10, spellPower 23 |
| 10843 Featherskin Cape | 3 | 54 / 49 | 65 / 60 | 1g 32s 45c | intellect 4, stamina 4, spellPower 18 |
| 10844 Spire of Hakkar | 3 | 54 / 49 | 65 / 60 | 2g 76s 96c | spirit 16, stamina 16, spellPower 32 |
| 10845 Warrior's Embrace | 3 | 54 / 49 | 65 / 60 | 1g 55s 68c | agility 4, stamina 11, defenseRating 24 |
| 10846 Bloodshot Greaves | 3 | 54 / 49 | 65 / 60 | 1g 0s 90c | agility 6, stamina 20, attackPower 10 |
| 11086 Jang'thraze the Protector | 3 | 50 / 45 | 65 / 60 | 1g 71s 27c |  |
| 11118 Archaedic Stone | 3 | 47 / 40 | 65 / 60 | 2g 15s 90c |  |
| 11121 Darkwater Talwar | 3 | 26 / 21 | 65 / 60 | 88s 24c | strength 8 |
| 11262 Orb of Lorica | 3 | 44 / 34 | 65 / 60 | 54s 96c | intellect 6, spirit 11 |
| 11263 Nether Force Wand | 3 | 40 / 30 | 65 / 60 | 1g 5s 42c | intellect 7 |
| 11302 Uther's Strength | 3 | 52 / 47 | 65 / 60 | 71s 30c |  |
| 11310 Flameseer Mantle | 3 | 47 / 40 | 65 / 60 | 1g 64s 96c | spirit 15, spellPower 18 |
| 11311 Emberscale Cape | 3 | 46 / 40 | 65 / 60 | 1g 53s 32c | spirit 8, stamina 12 |
| 11321 The Hungerer | 3 | 18 / 13 | 65 / 60 | 54s 8c | strength 22 |
| 11603 Vilerend Slicer | 3 | 51 / 46 | 65 / 60 | 1g 91s 61c |  |
| 11623 Spritecaster Cape | 3 | 57 / 47 | 65 / 60 | 1g 25s 0c | intellect 5, spirit 10, stamina 5, spellPower 12 |
| 11624 Kentic Amice | 3 | 57 / 47 | 65 / 60 | 1g 13s 50c | intellect 5, spirit 18, stamina 4, spellPower 13 |
| 11625 Enthralled Sphere | 3 | 57 / 48 | 65 / 60 | 1g 4s 53c | spirit 6, stamina 5, hitRating 5, hasteRating 4 |
| 11626 Blackveil Cape | 3 | 57 / 48 | 65 / 60 | 1g 21s 23c | agility 14, stamina 8, armorPenetrationRating 5 |
| 11627 Fleetfoot Greaves | 3 | 57 / 48 | 65 / 60 | 91s 68c | agility 15, stamina 7, hitRating 6, critRating 7, hasteRating 8 |
| 11628 Houndmaster's Bow | 3 | 57 / 48 | 65 / 60 | 2g 3s 61c | agility 7 |
| 11629 Houndmaster's Rifle | 3 | 57 / 48 | 65 / 60 | 2g 4s 39c | strength 7, stamina 6 |
| 11631 Stoneshell Guard | 3 | 57 / 47 | 65 / 60 | 1g 24s 34c | stamina 10, defenseRating 12, blockValue 18 |
| 11632 Earthslag Shoulders | 3 | 57 / 47 | 65 / 60 | 1g 2s 19c | strength 10, stamina 8, critRating 7, expertiseRating 3, spellPower 12 |
| 11633 Spiderfang Carapace | 3 | 57 / 49 | 65 / 60 | 1g 53s 96c | strength 14, stamina 11, hitRating 10, expertiseRating 8 |
| 11634 Silkweb Gloves | 3 | 57 / 49 | 65 / 60 | 88s 30c | intellect 5, stamina 6, hasteRating 12, spellPower 14 |
| 11635 Hookfang Shanker | 3 | 57 / 49 | 65 / 60 | 2g 95s 43c | stamina 5, hasteRating 6, attackPower 16 |
| 11662 Ban'thok Sash | 3 | 57 / 49 | 65 / 60 | 93s 28c | intellect 9, stamina 5, hitRating 7, critRating 7, spellPower 15 |
| 11665 Ogreseer Fists | 3 | 57 / 49 | 65 / 60 | 1g 6s 65c | intellect 9, spirit 7, stamina 5, hitRating 6, spellPower 18 |
| 11669 Naglering | 3 | 57 / 54 | 65 / 60 | 1g 71s 58c | stamina 9, defenseRating 5, expertiseRating 5 |
| 11675 Shadefiend Boots | 3 | 57 / 50 | 65 / 60 | 90s 40c | agility 9, stamina 11, dodgeRating 5, spellPower 12 |
| 11677 Graverot Cape | 3 | 57 / 50 | 65 / 60 | 1g 45s 69c | stamina 9, hasteRating 9, attackPower 26 |
| 11678 Carapace of Anub'shiah | 3 | 57 / 50 | 65 / 60 | 1g 70s 59c | strength 10, stamina 13, defenseRating 5, parryRating 9 |
| 11679 Rubicund Armguards | 3 | 57 / 50 | 65 / 60 | 1g 46s 73c | agility 8, stamina 8, critRating 8, attackPower 10 |
| 11685 Splinthide Shoulders | 3 | 57 / 50 | 65 / 60 | 1g 74s 27c | strength 10, stamina 10, critRating 16 |
| 11686 Girdle of Beastial Fury | 3 | 57 / 50 | 65 / 60 | 1g 16s 62c | strength 8, stamina 8, attackPower 18, armorPenetrationRating 8 |
| 11702 Grizzle's Skinner | 3 | 57 / 50 | 65 / 60 | 3g 6s 27c | stamina 5, critRating 7, attackPower 13 |
| 11703 Stonewall Girdle | 3 | 57 / 50 | 65 / 60 | 1g 62s 33c | stamina 8, defenseRating 5, blockValue 15 |
| 11722 Dregmetal Spaulders | 3 | 57 / 50 | 65 / 60 | 1g 3s 82c | intellect 8, stamina 5, hitRating 19, spellPower 11 |
| 11728 Savage Gladiator Leggings | 3 | 57 / 52 | 65 / 60 | 1g 58s 35c | agility 12, stamina 11, critRating 10, expertiseRating 5, attackPower 14 |
| 11729 Savage Gladiator Helm | 3 | 57 / 52 | 65 / 60 | 1g 19s 21c | agility 14, stamina 11, critRating 8, expertiseRating 4, attackPower 21 |
| 11730 Savage Gladiator Grips | 3 | 57 / 52 | 65 / 60 | 1g 59s 53c | agility 13, intellect 8, stamina 10, attackPower 15 |
| 11731 Savage Gladiator Greaves | 3 | 57 / 52 | 65 / 60 | 1g 20s 63c | agility 10, stamina 8, hitRating 11, attackPower 12 |
| 11735 Ragefury Eyepatch | 3 | 57 / 52 | 65 / 60 | 1g 4s 19c | stamina 7, hitRating 10, attackPower 22, armorPenetrationRating 14 |
| 11744 Bloodfist | 3 | 57 / 51 | 65 / 60 | 3g 27s 2c | attackPower 23 |
| 11745 Fists of Phalanx | 3 | 57 / 51 | 65 / 60 | 1g 73s 32c | strength 19, intellect 10, stamina 9 |
| 11746 Golem Skull Helm | 3 | 57 / 51 | 65 / 60 | 1g 29s 49c | strength 8, stamina 16, defenseRating 6, blockValue 14 |
| 11747 Flamestrider Robes | 3 | 57 / 48 | 65 / 60 | 1g 4s 12c | intellect 5, spirit 17, stamina 7, hitRating 7, spellPower 18 |
| 11748 Pyric Caduceus | 3 | 57 / 48 | 65 / 60 | 2g 9s 3c | critRating 6, spellPower 9 |
| 11749 Searingscale Leggings | 3 | 57 / 48 | 65 / 60 | 1g 25s 89c | agility 12, intellect 8, stamina 11, hasteRating 8, attackPower 26 |
| 11750 Kindling Stave | 3 | 57 / 48 | 65 / 60 | 3g 60s 29c | intellect 11, spirit 16, stamina 15, hasteRating 12, spellPower 56 |
| 11755 Verek's Collar | 3 | 57 / 51 | 65 / 60 | 1g 46s 28c | stamina 13, defenseRating 10, parryRating 10 |
| 11764 Cinderhide Armsplints | 3 | 57 / 52 | 65 / 60 | 1g 29s 98c |  |
| 11765 Pyremail Wristguards | 3 | 57 / 52 | 65 / 60 | 1g 56s 57c |  |
| 11766 Flameweave Cuffs | 3 | 57 / 52 | 65 / 60 | 1g 7s 58c | spellPower 11 |
| 11767 Emberplate Armguards | 3 | 57 / 52 | 65 / 60 | 95s 2c |  |
| 11768 Incendic Bracers | 3 | 57 / 52 | 65 / 60 | 1g 8s 37c | intellect 7, stamina 5, critRating 12, spellPower 5 |
| 11782 Boreal Mantle | 3 | 57 / 52 | 65 / 60 | 1g 59s 1c | intellect 11, stamina 7, critRating 14, spellPower 8 |
| 11783 Chillsteel Girdle | 3 | 57 / 52 | 65 / 60 | 1g 59s 60c | intellect 8, stamina 10, manaRegen 15, spellPower 25 |
| 11784 Arbiter's Blade | 3 | 57 / 48 | 65 / 60 | 2g 81s 96c | intellect 8, stamina 7, manaRegen 6, spellPower 39 |
| 11785 Rock Golem Bulwark | 3 | 57 / 53 | 65 / 60 | 1g 81s 77c | strength 11, stamina 12, defenseRating 10 |
| 11786 Stone of the Earth | 3 | 57 / 51 | 65 / 60 | 4g 22s 83c | strength 17, stamina 19, parryRating 12, expertiseRating 5 |
| 11787 Shalehusk Boots | 3 | 57 / 53 | 65 / 60 | 1g 49s 92c | stamina 9, dodgeRating 16 |
| 11802 Lavacrest Leggings | 3 | 57 / 53 | 65 / 60 | 1g 96s 62c | strength 8, intellect 9, stamina 12, defenseRating 8, hitRating 6, spellPower 13 |
| 11803 Force of Magma | 3 | 57 / 51 | 65 / 60 | 4g 18s 15c | strength 13, stamina 11, critRating 7, expertiseRating 5 |
| 11805 Rubidium Hammer | 3 | 57 / 51 | 65 / 60 | 3g 37s 0c | stamina 10, defenseRating 7, dodgeRating 5, expertiseRating 2 |
| 11807 Sash of the Burning Heart | 3 | 57 / 53 | 65 / 60 | 1g 14s 42c | intellect 7, stamina 5, critRating 16, spellPower 9 |
| 11809 Flame Wrath | 3 | 57 / 51 | 65 / 60 | 4g 27s 39c | stamina 18, expertiseRating 15, spellPower 25 |
| 11810 Force of Will | 3 | 57 / 55 | 65 / 60 | 1g 0s 0c | defenseRating 11 |
| 11812 Cape of the Fire Salamander | 3 | 57 / 53 | 65 / 60 | 1g 74s 74c | stamina 11, defenseRating 5, dodgeRating 7 |
| 11814 Molten Fists | 3 | 57 / 53 | 65 / 60 | 1g 63s 54c | agility 10, intellect 7, stamina 8, hasteRating 12, attackPower 22 |
| 11815 Hand of Justice | 3 | 57 / 53 | 65 / 60 | 1g 0s 0c | attackPower 16 |
| 11816 Angerforge's Battle Axe | 3 | 57 / 51 | 65 / 60 | 4g 7s 36c | strength 12, stamina 9, expertiseRating 5, armorPenetrationRating 12 |
| 11817 Lord General's Sword | 3 | 57 / 51 | 65 / 60 | 3g 27s 12c | agility 8, stamina 4, critRating 8 |
| 11819 Second Wind | 3 | 57 / 54 | 65 / 60 | 1g 0s 0c | intellect 11, spellPower 14 |
| 11820 Royal Decorated Armor | 3 | 57 / 53 | 65 / 60 | 1g 67s 26c | agility 12, intellect 7, stamina 11, critRating 10, hasteRating 8, attackPower 17 |
| 11821 Warstrife Leggings | 3 | 57 / 53 | 65 / 60 | 1g 39s 91c | stamina 11, expertiseRating 6, attackPower 32, armorPenetrationRating 9 |
| 11822 Omnicast Boots | 3 | 57 / 54 | 65 / 60 | 88s 46c | intellect 11, spirit 11, stamina 8, spellPower 15 |
| 11823 Luminary Kilt | 3 | 57 / 54 | 65 / 60 | 1g 47s 98c | intellect 11, spirit 5, stamina 5, hitRating 6, critRating 6, hasteRating 6, spellPower 15 |
| 11824 Cyclopean Band | 3 | 57 / 49 | 65 / 60 | 1g 36s 58c | intellect 5, spirit 8, hitRating 6, spellPower 12 |
| 11832 Burst of Knowledge | 3 | 57 / 53 | 65 / 60 | 1g 0s 0c | intellect 11, hasteRating 5, spellPower 7 |
| 11839 Chief Architect's Monocle | 3 | 57 / 50 | 65 / 60 | 1g 39s 90c | intellect 10, stamina 7, hitRating 11, critRating 17, spellPower 10 |
| 11841 Senior Designer's Pantaloons | 3 | 57 / 50 | 65 / 60 | 93s 96c | intellect 12, spirit 8, stamina 12, hitRating 12, critRating 5, spellPower 11 |
| 11842 Lead Surveyor's Mantle | 3 | 57 / 50 | 65 / 60 | 1g 6s 57c | intellect 7, stamina 12, manaRegen 21, spellPower 24 |
| 11920 Wraith Scythe | 3 | 57 / 51 | 65 / 60 | 3g 39s 44c | agility 7, expertiseRating 2, spellPower 10 |
| 11921 Impervious Giant | 3 | 57 / 52 | 65 / 60 | 4g 51s 40c | stamina 18, defenseRating 9, parryRating 9, expertiseRating 6 |
| 11922 Blood-etched Blade | 3 | 57 / 52 | 65 / 60 | 3g 62s 43c | intellect 7, hitRating 13, spellPower 32 |
| 11923 The Hammer of Grace | 3 | 57 / 52 | 65 / 60 | 3g 63s 74c | spirit 14, hasteRating 7, spellPower 30 |
| 11924 Robes of the Royal Crown | 3 | 57 / 55 | 65 / 60 | 1g 27s 97c | intellect 15, spirit 16, stamina 11, spellPower 18 |
| 11925 Ghostshroud | 3 | 57 / 52 | 65 / 60 | 1g 3s 3c | agility 13, intellect 9, stamina 11, hitRating 6, hasteRating 8, expertiseRating 7, spellPower 16 |
| 11926 Deathdealer Breastplate | 3 | 57 / 52 | 65 / 60 | 1g 53s 69c | strength 11, stamina 9, critRating 16, armorPenetrationRating 8 |
| 11927 Legplates of the Eternal Guardian | 3 | 57 / 52 | 65 / 60 | 1g 80s 0c | stamina 11, defenseRating 17, dodgeRating 7 |
| 11928 Thaurissan's Royal Scepter | 3 | 57 / 55 | 65 / 60 | 1g 10s 23c | spirit 8, stamina 5, hasteRating 5 |
| 11929 Haunting Spectre Leggings | 3 | 57 / 52 | 65 / 60 | 1g 3s 63c | intellect 5, spirit 30, hitRating 7, spellPower 6 |
| 11930 The Emperor's New Cape | 3 | 57 / 55 | 65 / 60 | 91s 18c | agility 7, stamina 12, defenseRating 4, dodgeRating 5 |
| 11931 Dreadforge Retaliator | 3 | 57 / 54 | 65 / 60 | 3g 63s 15c | stamina 13, critRating 6, attackPower 22, armorPenetrationRating 12 |
| 11932 Guiding Stave of Wisdom | 3 | 57 / 54 | 65 / 60 | 3g 64s 52c | intellect 18, stamina 14, hitRating 9, critRating 14, hasteRating 12, spellPower 40 |
| 11933 Imperial Jewel | 3 | 57 / 55 | 65 / 60 | 98s 23c | stamina 8, expertiseRating 7, attackPower 25 |
| 11934 Emperor's Seal | 3 | 57 / 55 | 65 / 60 | 99s 61c | critRating 5, hasteRating 5 |
| 11935 Magmus Stone | 3 | 57 / 53 | 65 / 60 | 1g 31s 63c | spirit 14, stamina 14, critRating 9 |
| 11945 Dark Iron Ring | 3 | 53 / 48 | 65 / 60 | 65s 93c | stamina 9 |
| 11946 Fire Opal Necklace | 3 | 52 / 47 | 65 / 60 | 79s 13c | stamina 9 |
| 12103 Star of Mystaria | 3 | 57 / 58 | 65 / 60 | 1g 21s 58c | intellect 3, spirit 6, hitRating 11, spellPower 10 |
| 12243 Smoldering Claw | 3 | 54 / 49 | 65 / 60 | 2g 87s 38c | strength 16 |
| 12463 Drakefang Butcher | 3 | 53 / 48 | 65 / 60 | 2g 65s 29c | strength 16 |
| 12464 Bloodfire Talons | 3 | 53 / 48 | 65 / 60 | 1g 6s 51c | intellect 5, spirit 9, stamina 10, spellPower 18 |
| 12465 Nightfall Drape | 3 | 53 / 48 | 65 / 60 | 1g 28s 27c | stamina 14, dodgeRating 8 |
| 12466 Dawnspire Cord | 3 | 53 / 48 | 65 / 60 | 85s 82c | intellect 11, spirit 8, hitRating 13 |
| 12470 Sandstalker Ankleguards | 3 | 47 / 42 | 65 / 60 | 1g 9s 81c | agility 17, hitRating 3, attackPower 12 |
| 12471 Desertwalker Cane | 3 | 47 / 42 | 65 / 60 | 84s 10c | intellect 4, spirit 13, stamina 5 |
| 12527 Ribsplitter | 3 | 57 / 48 | 65 / 60 | 2g 94s 44c | attackPower 11 |
| 12528 The Judge's Gavel | 3 | 57 / 47 | 65 / 60 | 3g 15s 28c | strength 13, stamina 12, hitRating 5, critRating 10 |
| 12531 Searing Needle | 3 | 57 / 46 | 65 / 60 | 2g 40s 70c | agility 7, stamina 6, critRating 6 |
| 12532 Spire of the Stoneshaper | 3 | 57 / 51 | 65 / 60 | 4g 4s 18c | intellect 27, stamina 21, critRating 25, spellPower 45 |
| 12535 Doomforged Straightedge | 3 | 57 / 49 | 65 / 60 | 2g 91s 5c | strength 7, stamina 7, hitRating 7 |
| 12542 Funeral Pyre Vestment | 3 | 57 / 46 | 65 / 60 | 1g 54s 45c | intellect 4, spirit 8, stamina 8, critRating 8, hasteRating 8, spellPower 19 |
| 12546 Aristocratic Cuffs | 3 | 57 / 49 | 65 / 60 | 93s 29c | stamina 5, hitRating 8, critRating 11, spellPower 5 |
| 12547 Mar Alom's Grip | 3 | 57 / 51 | 65 / 60 | 1g 31s 49c | intellect 6, spirit 16, stamina 4, spellPower 16 |
| 12549 Braincage | 3 | 57 / 47 | 65 / 60 | 1g 70s 88c | intellect 16, stamina 16, defenseRating 5, hitRating 9, expertiseRating 7, spellPower 10 |
| 12550 Runed Golem Shackles | 3 | 57 / 48 | 65 / 60 | 1g 42s 23c | stamina 10, defenseRating 8, blockRating 11, spellPower 10 |
| 12551 Stoneshield Cloak | 3 | 57 / 51 | 65 / 60 | 1g 44s 93c | stamina 16 |
| 12552 Blisterbane Wrap | 3 | 57 / 50 | 65 / 60 | 1g 37s 25c | strength 11, stamina 6, armorPenetrationRating 5 |
| 12553 Swiftwalker Boots | 3 | 57 / 54 | 65 / 60 | 1g 10s 62c | agility 12, intellect 9, stamina 9, hasteRating 7, spellPower 13 |
| 12554 Hands of the Exalted Herald | 3 | 57 / 54 | 65 / 60 | 1g 18s 43c | intellect 7, spirit 9, stamina 4, hasteRating 7, spellPower 15 |
| 12555 Battlechaser's Greaves | 3 | 57 / 50 | 65 / 60 | 1g 24s 52c | stamina 9, blockRating 7, blockValue 14 |
| 12556 High Priestess Boots | 3 | 57 / 54 | 65 / 60 | 89s 48c | intellect 8, spirit 4, stamina 9, hitRating 7, hasteRating 8, spellPower 10 |
| 12557 Ebonsteel Spaulders | 3 | 57 / 54 | 65 / 60 | 1g 56s 85c | strength 7, stamina 14, defenseRating 7 |
| 12582 Keris of Zul'Serak | 3 | 57 / 55 | 65 / 60 | 3g 20s 0c | agility 5, stamina 3, attackPower 8, armorPenetrationRating 3 |
| 12583 Blackhand Doomsaw | 3 | 57 / 58 | 65 / 60 | 4g 18s 22c | critRating 18, hasteRating 11, expertiseRating 14 |
| 12587 Eye of Rend | 3 | 57 / 58 | 65 / 60 | 1g 18s 31c | strength 9, stamina 10, hitRating 12, critRating 18 |
| 12588 Bonespike Shoulder | 3 | 57 / 58 | 65 / 60 | 1g 43s 15c | stamina 16, defenseRating 12, blockRating 14 |
| 12589 Dustfeather Sash | 3 | 57 / 56 | 65 / 60 | 1g 23s 75c | intellect 15, stamina 5, spellPower 23 |
| 12602 Draconian Deflector | 3 | 57 / 58 | 65 / 60 | 1g 98s 8c | stamina 9, defenseRating 10, blockRating 11, blockValue 21 |
| 12603 Nightbrace Tunic | 3 | 57 / 56 | 65 / 60 | 1g 51s 19c | agility 12, stamina 12, hitRating 7, attackPower 29 |
| 12604 Starfire Tiara | 3 | 57 / 55 | 65 / 60 | 89s 81c | intellect 8, spirit 17, stamina 3, hitRating 5, spellPower 19 |
| 12605 Serpentine Skuller | 3 | 57 / 51 | 65 / 60 | 2g 42s 56c | hitRating 7, spellPower 7 |
| 12606 Crystallized Girdle | 3 | 57 / 56 | 65 / 60 | 1g 52s 92c | intellect 5, spirit 9, stamina 5, hasteRating 9, spellPower 15 |
| 12608 Butcher's Apron | 3 | 57 / 53 | 65 / 60 | 1g 65s 40c | stamina 8, critRating 11, attackPower 16 |
| 12609 Polychromatic Visionwrap | 3 | 57 / 56 | 65 / 60 | 1g 23s 72c | stamina 8, spellPower 33 |
| 12621 Demonfork | 3 | 57 / 54 | 65 / 60 | 2g 81s 78c | agility 6, stamina 6, attackPower 8 |
| 12626 Funeral Cuffs | 3 | 57 / 54 | 65 / 60 | 1g 14s 89c | intellect 4, spirit 10, stamina 4, spellPower 13 |
| 12634 Chiselbrand Girdle | 3 | 57 / 55 | 65 / 60 | 95s 69c | agility 6, stamina 12, attackPower 28, armorPenetrationRating 8 |
| 12637 Backusarian Gauntlets | 3 | 57 / 55 | 65 / 60 | 1g 13s 48c | strength 16, stamina 11, hitRating 9 |
| 12651 Blackcrow | 3 | 57 / 54 | 65 / 60 | 2g 25s 35c | agility 5, hitRating 11 |
| 12653 Riphook | 3 | 57 / 54 | 65 / 60 | 2g 26s 99c | attackPower 22 |
| 12709 Finkle's Skinner | 3 | 57 / 58 | 65 / 60 | 3g 26s 22c | agility 11, stamina 7, attackPower 5 |
| 12791 Barman Shanker | 3 | 57 / 50 | 65 / 60 | 3g 28s 43c | stamina 7, attackPower 12, armorPenetrationRating 4 |
| 12793 Mixologist's Tunic | 3 | 57 / 50 | 65 / 60 | 1g 24s 4c | agility 14, stamina 15, dodgeRating 8 |
| 12905 Wildfire Cape | 3 | 57 / 56 | 65 / 60 | 98s 74c | strength 8, stamina 11, defenseRating 6, parryRating 7 |
| 12926 Flaming Band | 3 | 57 / 56 | 65 / 60 | 1g 49s 8c | spellPower 14 |
| 12927 Truestrike Shoulders | 3 | 57 / 56 | 65 / 60 | 1g 15s 58c | stamina 6, hitRating 12, expertiseRating 7, attackPower 21 |
| 12929 Emberfury Talisman | 3 | 57 / 56 | 65 / 60 | 98s 23c | strength 9, stamina 6, hitRating 5, critRating 6 |
| 12930 Briarwood Reed | 3 | 57 / 55 | 65 / 60 | 1g 0s 0c | spellPower 23 |
| 12935 Warmaster Legguards | 3 | 57 / 58 | 65 / 60 | 2g 28s 36c | strength 10, stamina 11, critRating 8, armorPenetrationRating 12 |
| 12936 Battleborn Armbraces | 3 | 57 / 58 | 65 / 60 | 1g 15s 25c | stamina 7, hitRating 9, critRating 9, attackPower 8 |
| 12939 Dal'Rend's Tribal Guardian | 3 | 57 / 58 | 65 / 60 | 3g 39s 57c | stamina 6, expertiseRating 6, attackPower 13 |
| 12940 Dal'Rend's Sacred Charge | 3 | 57 / 58 | 65 / 60 | 3g 8s 34c | critRating 8, expertiseRating 4, attackPower 13 |
| 12952 Gyth's Skull | 3 | 57 / 55 | 65 / 60 | 1g 62s 24c | stamina 18, defenseRating 12 |
| 12953 Dragoneye Coif | 3 | 57 / 55 | 65 / 60 | 1g 39s 84c | stamina 13, attackPower 27 |
| 12960 Tribal War Feathers | 3 | 57 / 55 | 65 / 60 | 1g 10s 95c | intellect 10, stamina 8, hitRating 6, spellPower 16 |
| 12963 Blademaster Leggings | 3 | 57 / 58 | 65 / 60 | 1g 55s 92c | agility 11, stamina 8, critRating 8, attackPower 22, armorPenetrationRating 6 |
| 12964 Tristam Legguards | 3 | 57 / 58 | 65 / 60 | 1g 87s 82c | agility 14, stamina 11, hitRating 4, hasteRating 9, attackPower 23 |
| 12965 Spiritshroud Leggings | 3 | 57 / 58 | 65 / 60 | 1g 25s 69c | intellect 10, spirit 19, stamina 8, spellPower 20 |
| 12966 Blackmist Armguards | 3 | 57 / 58 | 65 / 60 | 1g 57s 72c | agility 9, strength 5, stamina 8, hitRating 9 |
| 12967 Bloodmoon Cloak | 3 | 57 / 58 | 65 / 60 | 94s 98c | hitRating 5, critRating 7, hasteRating 4, spellPower 10 |
| 12968 Frostweaver Cape | 3 | 57 / 58 | 65 / 60 | 95s 34c | spirit 7, hitRating 5, critRating 6, spellPower 9 |
| 12969 Seeping Willow | 3 | 57 / 58 | 65 / 60 | 3g 98s 75c | strength 10, intellect 11, spellPower 19 |
| 12974 The Black Knight | 3 | 31 / 26 | 65 / 60 | 1g 52s 63c |  |
| 12975 Prospector Axe | 3 | 20 / 15 | 65 / 60 | 55s 14c | strength 13, stamina 15 |
| 12976 Ironpatch Blade | 3 | 20 / 15 | 65 / 60 | 44s 27c | strength 10, stamina 5 |
| 12977 Magefist Gloves | 3 | 20 / 15 | 65 / 60 | 8s 89c | intellect 12, spirit 9, stamina 7 |
| 12978 Stormbringer Belt | 3 | 20 / 15 | 65 / 60 | 13s 37c | strength 13, stamina 5 |
| 12979 Firebane Cloak | 3 | 21 / 16 | 65 / 60 | 15s 43c | stamina 14 |
| 12982 Silver-linked Footguards | 3 | 21 / 16 | 65 / 60 | 21s 28c | strength 6, stamina 13 |
| 12983 Rakzur Club | 3 | 21 / 16 | 65 / 60 | 59s 7c | strength 8, spirit 10, stamina 16 |
| 12984 Skycaller | 3 | 21 / 16 | 65 / 60 | 35s 58c |  |
| 12985 Ring of Defense | 3 | 22 / 17 | 65 / 60 | 23s 8c | defenseRating 13 |
| 12987 Darkweave Breeches | 3 | 22 / 17 | 65 / 60 | 22s 67c | intellect 15, spirit 13, stamina 9 |
| 12988 Starsight Tunic | 3 | 22 / 17 | 65 / 60 | 28s 44c | spirit 24, stamina 10 |
| 12989 Gargoyle's Bite | 3 | 22 / 20 | 65 / 60 | 71s 36c | strength 22 |
| 12990 Razor's Edge | 3 | 23 / 18 | 65 / 60 | 64s 74c | strength 10, spirit 5 |
| 12992 Searing Blade | 3 | 23 / 18 | 65 / 60 | 81s 51c |  |
| 12994 Thorbia's Gauntlets | 3 | 23 / 18 | 65 / 60 | 19s 70c | strength 13, stamina 5 |
| 12996 Band of Purification | 3 | 23 / 18 | 65 / 60 | 30s 55c | spirit 14, stamina 5 |
| 12997 Redbeard Crest | 3 | 24 / 19 | 65 / 60 | 48s 0c | strength 9, stamina 5 |
| 12998 Magician's Mantle | 3 | 25 / 20 | 65 / 60 | 25s 52c | intellect 20, spellPower 11 |
| 12999 Drakewing Bands | 3 | 25 / 20 | 65 / 60 | 21s 34c | stamina 6, hitRating 12 |
| 13000 Staff of Hale Magefire | 3 | 62 / 57 | 65 / 60 | 5g 6s 80c | intellect 24, spirit 24 |
| 13001 Maiden's Circle | 3 | 61 / 55 | 65 / 60 | 1g 6s 49c | intellect 7, spirit 6, spellPower 18 |
| 13002 Lady Alizabeth's Pendant | 3 | 59 / 54 | 65 / 60 | 1g 46s 17c | spirit 15, stamina 8 |
| 13003 Lord Alexander's Battle Axe | 3 | 56 / 51 | 65 / 60 | 4g 13s 67c | agility 17, strength 16, stamina 16 |
| 13004 Torch of Austen | 3 | 58 / 53 | 65 / 60 | 2g 79s 93c |  |
| 13005 Amy's Blanket | 3 | 28 / 23 | 65 / 60 | 33s 29c | spirit 14, stamina 6 |
| 13006 Mass of McGowan | 3 | 62 / 57 | 65 / 60 | 4g 26s 10c | strength 10, stamina 10 |
| 13007 Mageflame Cloak | 3 | 58 / 53 | 65 / 60 | 1g 69s 82c | spellPower 21 |
| 13008 Dalewind Trousers | 3 | 52 / 47 | 65 / 60 | 1g 60s 19c | intellect 10, spirit 27, stamina 5 |
| 13009 Cow King's Hide | 3 | 51 / 46 | 65 / 60 | 54s 52c | stamina 26 |
| 13010 Dreamsinger Legguards | 3 | 26 / 21 | 65 / 60 | 56s 4c | agility 7, strength 11, stamina 11 |
| 13011 Silver-lined Belt | 3 | 27 / 22 | 65 / 60 | 25s 78c | intellect 18, spellPower 10 |
| 13012 Yorgen Bracers | 3 | 27 / 22 | 65 / 60 | 31s 4c | agility 4, strength 9, stamina 4 |
| 13013 Elder Wizard's Mantle | 3 | 56 / 51 | 65 / 60 | 1g 54s 45c | intellect 24, spellPower 12 |
| 13014 Axe of Rin'ji | 3 | 53 / 48 | 65 / 60 | 2g 16s 91c | agility 6, stamina 12 |
| 13015 Serathil | 3 | 61 / 56 | 65 / 60 | 4g 34s 22c | strength 14 |
| 13016 Killmaim | 3 | 26 / 21 | 65 / 60 | 1g 19s 28c |  |
| 13017 Hellslayer Battle Axe | 3 | 40 / 35 | 65 / 60 | 2g 60s 90c |  |
| 13018 Executioner's Cleaver | 3 | 48 / 43 | 65 / 60 | 1g 99s 79c | strength 23, hitRating 10 |
| 13019 Harpyclaw Short Bow | 3 | 32 / 27 | 65 / 60 | 1g 19s 15c |  |
| 13020 Skystriker Bow | 3 | 39 / 34 | 65 / 60 | 2g 24s 64c |  |
| 13021 Needle Threader | 3 | 47 / 42 | 65 / 60 | 1g 4s 34c | spirit 4, stamina 6 |
| 13022 Gryphonwing Long Bow | 3 | 55 / 50 | 65 / 60 | 1g 74s 94c | agility 8, stamina 4 |
| 13023 Eaglehorn Long Bow | 3 | 63 / 58 | 65 / 60 | 3g 20s 29c | agility 10, stamina 4 |
| 13024 Beazel's Basher | 3 | 29 / 24 | 65 / 60 | 1g 21s 60c | strength 11, spirit 4 |
| 13025 Deadwood Sledge | 3 | 37 / 32 | 65 / 60 | 2g 61s 62c | spirit 16, stamina 4 |
| 13026 Heaven's Light | 3 | 45 / 40 | 65 / 60 | 2g 43s 78c | agility 4, strength 4, intellect 4, spirit 5, stamina 4 |
| 13027 Bonesnapper | 3 | 53 / 48 | 65 / 60 | 2g 11s 45c | strength 11, stamina 5 |
| 13028 Bludstone Hammer | 3 | 61 / 56 | 65 / 60 | 4g 23s 34c | spirit 15, stamina 6 |
| 13029 Umbral Crystal | 3 | 43 / 38 | 65 / 60 | 54s 52c | stamina 6 |
| 13030 Basilisk Bone | 3 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 13031 Orb of Mistmantle | 3 | 28 / 23 | 65 / 60 | 28s 3c | spirit 7 |
| 13032 Sword of Corruption | 3 | 27 / 22 | 65 / 60 | 1g 3s 47c |  |
| 13033 Zealot Blade | 3 | 34 / 29 | 65 / 60 | 2g 2s 36c | intellect 10, spirit 12 |
| 13034 Speedsteel Rapier | 3 | 41 / 36 | 65 / 60 | 2g 14s 6c | agility 12, stamina 5 |
| 13035 Serpent Slicer | 3 | 49 / 44 | 65 / 60 | 1g 57s 13c |  |
| 13036 Assassination Blade | 3 | 57 / 52 | 65 / 60 | 3g 41s 57c | strength 3, critRating 15 |
| 13037 Crystalpine Stinger | 3 | 32 / 27 | 65 / 60 | 1g 18s 23c |  |
| 13038 Swiftwind | 3 | 40 / 35 | 65 / 60 | 2g 40s 75c | agility 7 |
| 13039 Skull Splitting Crossbow | 3 | 48 / 43 | 65 / 60 | 1g 11s 83c | strength 3, attackPower 14 |
| 13040 Heartseeking Crossbow | 3 | 56 / 51 | 65 / 60 | 2g 45s 37c | agility 9, stamina 4 |
| 13041 Guardian Blade | 3 | 26 / 21 | 65 / 60 | 1g 12s 92c | defenseRating 27 |
| 13042 Sword of the Magistrate | 3 | 41 / 36 | 65 / 60 | 2g 56s 7c | strength 9, spirit 11, stamina 17 |
| 13043 Blade of the Titans | 3 | 49 / 44 | 65 / 60 | 2g 2s 44c | strength 10, stamina 24 |
| 13044 Demonslayer | 3 | 57 / 52 | 65 / 60 | 4g 40s 0c |  |
| 13045 Viscous Hammer | 3 | 35 / 30 | 65 / 60 | 2g 70s 25c | strength 3, stamina 6, attackPower 36 |
| 13046 Blanchard's Stout | 3 | 50 / 45 | 65 / 60 | 2g 19s 2c | strength 20, stamina 15 |
| 13047 Twig of the World Tree | 3 | 58 / 53 | 65 / 60 | 4g 71s 57c | strength 14, spirit 12, stamina 21 |
| 13048 Looming Gavel | 3 | 31 / 26 | 65 / 60 | 1g 49s 30c | agility 5, stamina 10 |
| 13049 Deanship Claymore | 3 | 29 / 26 | 65 / 60 | 1g 54s 80c | spirit 7, defenseRating 26 |
| 13051 Witchfury | 3 | 44 / 39 | 65 / 60 | 2g 97s 56c |  |
| 13052 Warmonger | 3 | 52 / 47 | 65 / 60 | 2g 60s 49c | strength 3, hitRating 35 |
| 13053 Doombringer | 3 | 60 / 55 | 65 / 60 | 4g 93s 22c |  |
| 13054 Grim Reaper | 3 | 40 / 35 | 65 / 60 | 2g 39s 61c |  |
| 13055 Bonechewer | 3 | 48 / 43 | 65 / 60 | 1g 83s 55c | strength 23, stamina 10 |
| 13056 Frenzied Striker | 3 | 56 / 51 | 65 / 60 | 4g 2s 76c | parryRating 20, hitRating 20 |
| 13057 Bloodpike | 3 | 28 / 23 | 65 / 60 | 1g 34s 56c |  |
| 13058 Khoo's Point | 3 | 44 / 39 | 65 / 60 | 2g 83s 58c | spirit 12, stamina 23 |
| 13059 Stoneraven | 3 | 52 / 47 | 65 / 60 | 2g 42s 0c | agility 13, strength 13, spirit 9, stamina 15 |
| 13060 The Needler | 3 | 60 / 55 | 65 / 60 | 5g 6s 54c |  |
| 13062 Thunderwood | 3 | 27 / 22 | 65 / 60 | 74s 79c |  |
| 13063 Starfaller | 3 | 34 / 29 | 65 / 60 | 1g 46s 30c |  |
| 13064 Jaina's Firestarter | 3 | 42 / 37 | 65 / 60 | 2g 87s 18c | intellect 9, spirit 4 |
| 13065 Wand of Allistarj | 3 | 50 / 45 | 65 / 60 | 1g 30s 91c |  |
| 13066 Wyrmslayer Spaulders | 3 | 51 / 46 | 65 / 60 | 98s 23c | agility 8, strength 12, stamina 12 |
| 13067 Hydralick Armor | 3 | 54 / 49 | 65 / 60 | 1g 56s 87c | agility 8, strength 13, stamina 20 |
| 13068 Obsidian Greaves | 3 | 42 / 40 | 65 / 60 | 2g 8s 97c | agility 6, strength 10, stamina 10 |
| 13070 Sapphiron's Scale Boots | 3 | 58 / 53 | 65 / 60 | 1g 53s 79c | agility 9, strength 14, stamina 14 |
| 13071 Plated Fist of Hakoo | 3 | 45 / 40 | 65 / 60 | 1g 78s 72c | agility 10, strength 10, stamina 10 |
| 13072 Stonegrip Gauntlets | 3 | 60 / 55 | 65 / 60 | 1g 14s 70c | strength 9, stamina 14, defenseRating 15 |
| 13073 Mugthol's Helm | 3 | 52 / 47 | 65 / 60 | 99s 13c | strength 10, spirit 17, stamina 17 |
| 13074 Golem Shard Leggings | 3 | 46 / 41 | 65 / 60 | 87s 77c | strength 22, defenseRating 9 |
| 13075 Direwing Legguards | 3 | 63 / 58 | 65 / 60 | 2g 17s 47c | agility 15, strength 15, spirit 16, stamina 16 |
| 13076 Giantslayer Bracers | 3 | 48 / 43 | 65 / 60 | 1g 3s 75c | agility 5, strength 10, stamina 6 |
| 13077 Girdle of Uther | 3 | 57 / 52 | 65 / 60 | 90s 49c | agility 9, strength 9, intellect 9, spirit 10, stamina 10 |
| 13079 Shield of Thorsen | 3 | 30 / 25 | 65 / 60 | 83s 99c | strength 11 |
| 13081 Skullance Shield | 3 | 38 / 33 | 65 / 60 | 1g 78s 9c | agility 4, strength 8, stamina 5 |
| 13082 Mountainside Buckler | 3 | 46 / 41 | 65 / 60 | 1g 65s 44c | intellect 6, spirit 16 |
| 13083 Garrett Family Crest | 3 | 62 / 57 | 65 / 60 | 2g 2s 18c | agility 5, intellect 4, spirit 17 |
| 13084 Kaleidoscope Chain | 3 | 35 / 30 | 65 / 60 | 1g 32s 29c | agility 4, strength 4, intellect 4, spirit 4, stamina 4 |
| 13085 Horizon Choker | 3 | 51 / 46 | 65 / 60 | 91s 37c | intellect 16, spirit 4, stamina 4 |
| 13087 River Pride Choker | 3 | 33 / 28 | 65 / 60 | 1g 17s 92c | strength 4, stamina 10 |
| 13088 Gazlowe's Charm | 3 | 41 / 36 | 65 / 60 | 1g 48s 27c | strength 4, spirit 3, stamina 11 |
| 13089 Skibi's Pendant | 3 | 49 / 44 | 65 / 60 | 80s 39c | agility 13, strength 5, spirit 3 |
| 13091 Medallion of Grand Marshal Morris | 3 | 57 / 52 | 65 / 60 | 1g 6s 37c | stamina 7, defenseRating 15 |
| 13093 Blush Ember Ring | 3 | 37 / 32 | 65 / 60 | 67s 62c | agility 6, strength 4, spirit 9 |
| 13094 The Queen's Jewel | 3 | 30 / 25 | 65 / 60 | 52s 92c | intellect 4, spirit 16, stamina 2 |
| 13095 Assault Band | 3 | 44 / 39 | 65 / 60 | 1g 32s 92c | spirit 5, stamina 7, attackPower 20 |
| 13096 Band of the Hierophant | 3 | 60 / 55 | 65 / 60 | 79s 14c | intellect 9, spirit 11, stamina 7 |
| 13097 Thunderbrow Ring | 3 | 29 / 24 | 65 / 60 | 43s 29c | agility 4, strength 10 |
| 13098 Painweaver Band | 3 | 57 / 58 | 65 / 60 | 1g 52s 83c | intellect 8, stamina 5, attackPower 14, spellPower 13 |
| 13099 Moccasins of the White Hare | 3 | 29 / 24 | 65 / 60 | 35s 78c | spirit 18, spellPower 9 |
| 13100 Furen's Boots | 3 | 44 / 39 | 65 / 60 | 1g 35s 54c | intellect 9, spirit 20 |
| 13101 Wolfrunner Shoes | 3 | 59 / 54 | 65 / 60 | 89s 49c | intellect 10, spirit 11, stamina 11, spellPower 13 |
| 13102 Cassandra's Grace | 3 | 47 / 42 | 65 / 60 | 86s 0c | spirit 9, stamina 7, spellPower 23 |
| 13103 Pads of the Venom Spider | 3 | 38 / 33 | 65 / 60 | 86s 35c | spirit 8, stamina 17 |
| 13105 Sutarn's Ring | 3 | 37 / 32 | 65 / 60 | 53s 69c | intellect 13, spirit 8, stamina 8 |
| 13106 Glowing Magical Bracelets | 3 | 31 / 26 | 65 / 60 | 30s 41c | intellect 16, spellPower 8 |
| 13107 Magiskull Cuffs | 3 | 62 / 57 | 65 / 60 | 1g 31s 60c | intellect 18, stamina 7 |
| 13108 Tigerstrike Mantle | 3 | 34 / 29 | 65 / 60 | 61s 16c | agility 9, stamina 8 |
| 13109 Blackflame Cape | 3 | 49 / 44 | 65 / 60 | 1g 1s 91c | agility 15 |
| 13110 Wolffear Harness | 3 | 36 / 31 | 65 / 60 | 1g 24s 21c | agility 21, stamina 7, hitRating 4 |
| 13111 Sandals of the Insurgent | 3 | 54 / 49 | 65 / 60 | 1g 74s 92c | intellect 9, spirit 22 |
| 13112 Winged Helm | 3 | 48 / 43 | 65 / 60 | 1g 20s 31c | intellect 11, spellPower 27 |
| 13113 Feathermoon Headdress | 3 | 63 / 58 | 65 / 60 | 1g 15s 58c | intellect 23, stamina 13 |
| 13114 Troll's Bane Leggings | 3 | 30 / 25 | 65 / 60 | 64s 36c | agility 17, stamina 5, attackPower 10 |
| 13115 Sheepshear Mantle | 3 | 45 / 40 | 65 / 60 | 1g 74s 78c | intellect 7, stamina 4, spellPower 24 |
| 13116 Spaulders of the Unseen | 3 | 61 / 56 | 65 / 60 | 1g 16s 91c | agility 22, intellect 4, stamina 7 |
| 13117 Ogron's Sash | 3 | 42 / 37 | 65 / 60 | 95s 77c | agility 9, strength 9, stamina 9 |
| 13118 Serpentine Sash | 3 | 57 / 52 | 65 / 60 | 1g 32s 52c | agility 14, strength 9, stamina 14 |
| 13119 Enchanted Kodo Bracers | 3 | 39 / 34 | 65 / 60 | 76s 58c | intellect 7, spirit 17 |
| 13120 Deepfury Bracers | 3 | 55 / 50 | 65 / 60 | 1g 18s 82c | agility 15, strength 4, stamina 4 |
| 13121 Wing of the Whelpling | 3 | 38 / 33 | 65 / 60 | 85s 71c | agility 5, stamina 12 |
| 13122 Dark Phantom Cape | 3 | 55 / 50 | 65 / 60 | 1g 43s 62c | agility 15, spirit 6 |
| 13123 Dreamwalker Armor | 3 | 62 / 57 | 65 / 60 | 1g 94s 56c | intellect 18, spirit 20, stamina 17 |
| 13124 Ravasaur Scale Boots | 3 | 35 / 30 | 65 / 60 | 99s 91c | strength 4, stamina 13, hitRating 6 |
| 13125 Elven Chain Boots | 3 | 50 / 45 | 65 / 60 | 1g 61s 93c | agility 18, stamina 3, hitRating 7 |
| 13126 Battlecaller Gauntlets | 3 | 53 / 48 | 65 / 60 | 1g 29s 68c | agility 8, stamina 9, attackPower 30 |
| 13127 Frostreaver Crown | 3 | 32 / 27 | 65 / 60 | 75s 54c | strength 5, stamina 18, critRating 5 |
| 13128 High Bergg Helm | 3 | 47 / 42 | 65 / 60 | 1g 31s 79c | intellect 16, stamina 10, critRating 15 |
| 13129 Firemane Leggings | 3 | 39 / 34 | 65 / 60 | 1g 90s 54c | strength 20, stamina 5 |
| 13130 Windrunner Legguards | 3 | 56 / 51 | 65 / 60 | 1g 56s 66c | agility 27, stamina 11 |
| 13131 Sparkleshell Mantle | 3 | 29 / 24 | 65 / 60 | 57s 82c | agility 6, stamina 16 |
| 13132 Skeletal Shoulders | 3 | 43 / 38 | 65 / 60 | 1g 83s 51c | strength 7, stamina 16 |
| 13133 Drakesfire Epaulets | 3 | 61 / 56 | 65 / 60 | 1g 39s 32c | intellect 14, spirit 17, stamina 6 |
| 13134 Belt of the Gladiator | 3 | 49 / 44 | 65 / 60 | 96s 46c | strength 18, stamina 7 |
| 13135 Lordly Armguards | 3 | 59 / 54 | 65 / 60 | 87s 51c | agility 7, strength 7, intellect 7, spirit 8, stamina 8 |
| 13136 Lil Timmy's Peashooter | 3 | 21 / 16 | 65 / 60 | 36s 41c | attackPower 11 |
| 13137 Ironweaver | 3 | 34 / 29 | 65 / 60 | 1g 46s 87c | strength 4, stamina 4 |
| 13138 The Silencer | 3 | 42 / 37 | 65 / 60 | 2g 88s 31c | attackPower 14 |
| 13139 Guttbuster | 3 | 50 / 45 | 65 / 60 | 1g 31s 44c | agility 8, strength 3 |
| 13141 Tooth of Gnarr | 3 | 57 / 58 | 65 / 60 | 1g 20s 93c | strength 10, stamina 9, spellPower 12 |
| 13142 Brigam Girdle | 3 | 57 / 58 | 65 / 60 | 1g 15s 26c | strength 12, stamina 11, hitRating 8, critRating 6 |
| 13144 Serenity Belt | 3 | 53 / 48 | 65 / 60 | 85s 82c | intellect 21, stamina 8 |
| 13145 Enormous Ogre Belt | 3 | 40 / 40 | 65 / 60 | 1g 19s 0c | strength 13, spirit 5, stamina 5 |
| 13146 Shell Launcher Shotgun | 3 | 58 / 53 | 65 / 60 | 2g 89s 20c |  |
| 13148 Chillpike | 3 | 57 / 56 | 65 / 60 | 3g 78s 0c | stamina 11, attackPower 24, spellPower 20 |
| 13161 Trindlehaven Staff | 3 | 57 / 56 | 65 / 60 | 3g 96s 84c | intellect 11, spirit 16, stamina 12, hasteRating 18, spellPower 49 |
| 13162 Reiver Claws | 3 | 57 / 56 | 65 / 60 | 1g 12s 16c | strength 11, stamina 11, critRating 7, expertiseRating 7 |
| 13163 Relentless Scythe | 3 | 57 / 57 | 65 / 60 | 4g 5s 22c | strength 12, stamina 16, dodgeRating 12, parryRating 14 |
| 13164 Heart of the Scale | 3 | 57 / 56 | 65 / 60 | 1g 5s 40c | stamina 14 |
| 13166 Slamshot Shoulders | 3 | 57 / 55 | 65 / 60 | 1g 55s 7c | strength 12, stamina 11, expertiseRating 6, armorPenetrationRating 5 |
| 13167 Fist of Omokk | 3 | 57 / 55 | 65 / 60 | 3g 71s 32c | strength 11, stamina 10, critRating 11, expertiseRating 5 |
| 13168 Plate of the Shaman King | 3 | 57 / 55 | 65 / 60 | 2g 8s 74c | strength 12, intellect 9, stamina 10, hitRating 6, expertiseRating 4, spellPower 16 |
| 13169 Tressermane Leggings | 3 | 57 / 55 | 65 / 60 | 1g 49s 68c | intellect 6, spirit 8, stamina 7, hasteRating 12, spellPower 17 |
| 13170 Skyshroud Leggings | 3 | 57 / 55 | 65 / 60 | 1g 20s 19c | intellect 5, stamina 5, spellPower 35 |
| 13177 Talisman of Evasion | 3 | 57 / 55 | 65 / 60 | 1g 63s 96c | agility 8, stamina 15, dodgeRating 11 |
| 13178 Rosewine Circle | 3 | 57 / 55 | 65 / 60 | 1g 37s 83c | spirit 9, stamina 3, critRating 7, spellPower 12 |
| 13179 Brazecore Armguards | 3 | 57 / 55 | 65 / 60 | 93s 23c | intellect 4, stamina 3, critRating 7, spellPower 14 |
| 13181 Demonskin Gloves | 3 | 57 / 52 | 65 / 60 | 1g 9s 97c | intellect 10, stamina 5, critRating 14, spellPower 12 |
| 13182 Phase Blade | 3 | 57 / 52 | 65 / 60 | 3g 67s 86c | stamina 10, hasteRating 7, attackPower 16 |
| 13183 Venomspitter | 3 | 57 / 55 | 65 / 60 | 3g 23s 57c | stamina 5, critRating 6, attackPower 8 |
| 13184 Fallbrush Handgrips | 3 | 57 / 56 | 65 / 60 | 1g 64s 63c | intellect 6, spirit 9, stamina 7, hitRating 5, hasteRating 5, spellPower 13 |
| 13185 Sunderseer Mantle | 3 | 57 / 56 | 65 / 60 | 99s 12c | intellect 6, spirit 12, stamina 4, hasteRating 6, spellPower 13 |
| 13198 Hurd Smasher | 3 | 57 / 55 | 65 / 60 | 3g 17s 82c | stamina 8, critRating 6, armorPenetrationRating 6 |
| 13199 Crushridge Bindings | 3 | 41 / 36 | 65 / 60 | 1g 9s 98c | strength 5, stamina 12 |
| 13203 Armswake Cloak | 3 | 57 / 55 | 65 / 60 | 97s 6c | strength 11, stamina 8, spellPower 8 |
| 13204 Bashguuder | 3 | 57 / 55 | 65 / 60 | 3g 24s 66c | strength 7, stamina 8 |
| 13205 Rhombeard Protector | 3 | 57 / 56 | 65 / 60 | 2g 11s 43c | strength 11, stamina 10, defenseRating 11, hitRating 3 |
| 13206 Wolfshear Leggings | 3 | 57 / 56 | 65 / 60 | 1g 19s 99c | intellect 5, spirit 9, hitRating 7, hasteRating 11, spellPower 15 |
| 13208 Bleak Howler Armguards | 3 | 57 / 56 | 65 / 60 | 1g 51s 14c | intellect 4, spirit 6, hasteRating 10, spellPower 8 |
| 13210 Pads of the Dread Wolf | 3 | 57 / 55 | 65 / 60 | 1g 12s 65c | stamina 9, hitRating 5, attackPower 24, armorPenetrationRating 9 |
| 13211 Slashclaw Bracers | 3 | 57 / 55 | 65 / 60 | 90s 47c | agility 9, intellect 7, stamina 8, spellPower 10 |
| 13212 Halycon's Spiked Collar | 3 | 57 / 55 | 65 / 60 | 1g 6s 71c | stamina 9, attackPower 14, armorPenetrationRating 12 |
| 13213 Smolderweb's Eye | 3 | 57 / 55 | 65 / 60 | 96s 33c | hitRating 14, critRating 8 |
| 13218 Fang of the Crystal Spider | 3 | 57 / 56 | 65 / 60 | 3g 22s 23c | stamina 5, expertiseRating 5, attackPower 11 |
| 13244 Gilded Gauntlets | 3 | 57 / 55 | 65 / 60 | 90s 51c | intellect 11, stamina 8, hitRating 15, spellPower 13 |
| 13245 Kresh's Back | 3 | 20 / 15 | 65 / 60 | 26s 62c | defenseRating 13 |
| 13248 Burstshot Harquebus | 3 | 56 / 51 | 65 / 60 | 2g 47s 25c | stamina 8, attackPower 10 |
| 13252 Cloudrunner Girdle | 3 | 57 / 55 | 65 / 60 | 1g 55s 43c | stamina 11, expertiseRating 3, attackPower 32, armorPenetrationRating 7 |
| 13253 Hands of Power | 3 | 57 / 55 | 65 / 60 | 1g 24s 79c | intellect 5, stamina 4, spellPower 29 |
| 13254 Astral Guard | 3 | 56 / 51 | 65 / 60 | 1g 61s 77c | stamina 7 |
| 13255 Trueaim Gauntlets | 3 | 57 / 54 | 65 / 60 | 89s 79c | stamina 7, hitRating 12, critRating 13, attackPower 13 |
| 13257 Demonic Runed Spaulders | 3 | 57 / 54 | 65 / 60 | 1g 13s 5c | agility 9, stamina 10, hitRating 8, critRating 7, spellPower 13 |
| 13258 Slaghide Gauntlets | 3 | 57 / 56 | 65 / 60 | 1g 61s 7c | agility 10, stamina 10, critRating 8 |
| 13259 Ribsteel Footguards | 3 | 57 / 56 | 65 / 60 | 1g 69s 41c | strength 7, stamina 10, dodgeRating 4, parryRating 5, expertiseRating 4 |
| 13260 Wind Dancer Boots | 3 | 61 / 56 | 65 / 60 | 1g 36s 17c | intellect 9, spirit 16, dodgeRating 12 |
| 13261 Globe of D'sak | 3 | 57 / 54 | 65 / 60 | 1g 4s 53c | intellect 5, stamina 5, critRating 10 |
| 13282 Ogreseer Tower Boots | 3 | 57 / 54 | 65 / 60 | 1g 71s 6c | intellect 8, stamina 8, hitRating 7, critRating 10, hasteRating 9 |
| 13283 Magus Ring | 3 | 57 / 54 | 65 / 60 | 1g 49s 8c | intellect 5, stamina 5, critRating 13, spellPower 7 |
| 13284 Swiftdart Battleboots | 3 | 57 / 53 | 65 / 60 | 1g 23s 66c | agility 11, intellect 8, stamina 8, hitRating 4, hasteRating 10, attackPower 12 |
| 13285 The Blackrock Slicer | 3 | 57 / 53 | 65 / 60 | 4g 57s 71c | attackPower 24, armorPenetrationRating 14 |
| 13286 Rivenspike | 3 | 57 / 53 | 65 / 60 | 3g 67s 56c | stamina 4, attackPower 9, armorPenetrationRating 5 |
| 13340 Cape of the Black Baron | 3 | 57 / 58 | 65 / 60 | 92s 81c | agility 11, attackPower 14 |
| 13344 Dracorian Gauntlets | 3 | 57 / 58 | 65 / 60 | 96s 82c | intellect 5, spirit 8, stamina 5, critRating 10, spellPower 15 |
| 13345 Seal of Rivendare | 3 | 57 / 58 | 65 / 60 | 1g 54s 58c | intellect 7, stamina 3, hasteRating 8, spellPower 12 |
| 13346 Robes of the Exalted | 3 | 57 / 58 | 65 / 60 | 1g 30s 5c | intellect 7, stamina 15, hasteRating 20, spellPower 10 |
| 13348 Demonshear | 3 | 57 / 58 | 65 / 60 | 4g 9s 36c | stamina 11, expertiseRating 12, attackPower 31 |
| 13349 Scepter of the Unholy | 3 | 57 / 58 | 65 / 60 | 3g 28s 68c | stamina 7, spellPower 14 |
| 13358 Wyrmtongue Shoulders | 3 | 57 / 58 | 65 / 60 | 1g 18s 34c | agility 16, stamina 9, hitRating 7, expertiseRating 6 |
| 13359 Crown of Tyranny | 3 | 57 / 58 | 65 / 60 | 1g 42s 53c | agility 15, stamina 14, critRating 10, spellPower 16 |
| 13360 Gift of the Elven Magi | 3 | 57 / 58 | 65 / 60 | 3g 17s 93c | intellect 8, spirit 8, stamina 8, spellPower 38 |
| 13361 Skullforge Reaver | 3 | 57 / 58 | 65 / 60 | 3g 19s 13c | strength 5, stamina 6, expertiseRating 2 |
| 13368 Bonescraper | 3 | 57 / 57 | 65 / 60 | 3g 23s 6c | attackPower 24 |
| 13369 Fire Striders | 3 | 57 / 58 | 65 / 60 | 98s 60c | intellect 5, spirit 14, stamina 7, critRating 6, spellPower 9 |
| 13371 Father Flame | 3 | 57 / 60 | 65 / 60 | 66s 58c | intellect 9, critRating 7 |
| 13372 Slavedriver's Cane | 3 | 57 / 55 | 65 / 60 | 3g 98s 56c | strength 21, stamina 16 |
| 13373 Band of Flesh | 3 | 57 / 55 | 65 / 60 | 1g 48s 47c | agility 6, strength 6, stamina 12, defenseRating 7 |
| 13374 Soulstealer Mantle | 3 | 57 / 55 | 65 / 60 | 89s 47c | stamina 7, hitRating 11, hasteRating 11, spellPower 8 |
| 13375 Crest of Retribution | 3 | 57 / 55 | 65 / 60 | 1g 91s 61c | stamina 12, blockRating 10, spellPower 16, blockValue 20 |
| 13376 Royal Tribunal Cloak | 3 | 57 / 54 | 65 / 60 | 1g 71s 73c | intellect 9, stamina 4, hasteRating 7, spellPower 10 |
| 13378 Songbird Blouse | 3 | 57 / 53 | 65 / 60 | 1g 37s 33c | intellect 8, stamina 11, hasteRating 9, expertiseRating 10, attackPower 20, spellPower 20 |
| 13379 Piccolo of the Flaming Fire | 3 | 57 / 53 | 65 / 60 | 1g 7s 35c | hasteRating 14 |
| 13380 Willey's Portable Howitzer | 3 | 57 / 56 | 65 / 60 | 2g 32s 3c | stamina 5, defenseRating 9 |
| 13381 Master Cannoneer Boots | 3 | 57 / 56 | 65 / 60 | 1g 62s 70c | strength 8, intellect 8, stamina 11, critRating 7, spellPower 12 |
| 13382 Cannonball Runner | 3 | 57 / 56 | 65 / 60 | 1g 8s 50c | attackPower 27 |
| 13383 Woollies of the Prancing Minstrel | 3 | 57 / 53 | 65 / 60 | 1g 67s 90c | intellect 7, spirit 13, stamina 7, hasteRating 7, spellPower 18 |
| 13384 Rainbow Girdle | 3 | 57 / 53 | 65 / 60 | 98s 87c | strength 10, stamina 9, critRating 5, expertiseRating 6, spellPower 9 |
| 13385 Tome of Knowledge | 3 | 57 / 56 | 65 / 60 | 1g 32s 38c | intellect 10, hitRating 8 |
| 13386 Archivist Cape | 3 | 57 / 56 | 65 / 60 | 94s 89c | intellect 8, stamina 12, defenseRating 7, spellPower 11 |
| 13387 Foresight Girdle | 3 | 57 / 56 | 65 / 60 | 95s 24c | attackPower 14, spellPower 11, healthRegen 11 |
| 13394 Skul's Cold Embrace | 3 | 57 / 54 | 65 / 60 | 1g 98s 80c | strength 10, stamina 12, defenseRating 5, spellPower 11, blockValue 8 |
| 13395 Skul's Fingerbone Claws | 3 | 57 / 54 | 65 / 60 | 1g 42s 55c | agility 8, stamina 14, dodgeRating 9, spellPower 13 |
| 13396 Skul's Ghastly Touch | 3 | 57 / 52 | 65 / 60 | 2g 57s 11c | spellPower 13 |
| 13397 Stoneskin Gargoyle Cape | 3 | 57 / 56 | 65 / 60 | 91s 75c | agility 5, strength 5, stamina 9, defenseRating 5 |
| 13398 Boots of the Shrieker | 3 | 57 / 57 | 65 / 60 | 1g 16s 71c | intellect 4, spirit 18, stamina 5, spellPower 13 |
| 13399 Gargoyle Shredder Talons | 3 | 57 / 54 | 65 / 60 | 2g 89s 45c | hasteRating 6, attackPower 9 |
| 13400 Vambraces of the Sadist | 3 | 57 / 54 | 65 / 60 | 1g 2s 26c | strength 9, stamina 5, critRating 10 |
| 13401 The Cruel Hand of Timmy | 3 | 57 / 56 | 65 / 60 | 3g 10s 47c | stamina 5, attackPower 11, armorPenetrationRating 5 |
| 13402 Timmy's Galoshes | 3 | 57 / 54 | 65 / 60 | 1g 32s 30c | agility 9, stamina 8, attackPower 18, armorPenetrationRating 10 |
| 13403 Grimgore Noose | 3 | 57 / 54 | 65 / 60 | 1g 17s 52c | intellect 7, spirit 5, hasteRating 12, spellPower 15 |
| 13404 Mask of the Unforgiven | 3 | 57 / 52 | 65 / 60 | 99s 35c | agility 15, stamina 12, hitRating 10, critRating 14 |
| 13405 Wailing Nightbane Pauldrons | 3 | 57 / 52 | 65 / 60 | 1g 43s 3c | strength 9, stamina 10, parryRating 11 |
| 13408 Soul Breaker | 3 | 57 / 52 | 65 / 60 | 3g 67s 86c | strength 5, stamina 4, spellPower 10 |
| 13409 Tearfall Bracers | 3 | 57 / 52 | 65 / 60 | 1g 10s 75c | hasteRating 7 |
| 13498 Handcrafted Mastersmith Leggings | 3 | 57 / 55 | 65 / 60 | 2g 17s 56c | strength 11, stamina 15, defenseRating 6 |
| 13502 Handcrafted Mastersmith Girdle | 3 | 57 / 58 | 65 / 60 | 1g 18s 68c | strength 8, stamina 11, defenseRating 6 |
| 13515 Ramstein's Lightning Bolts | 3 | 57 / 55 | 65 / 60 | 96s 0c | attackPower 18, spellPower 14 |
| 13524 Skull of Burning Shadows | 3 | 57 / 57 | 65 / 60 | 83s 6c | stamina 16, hitRating 9 |
| 13529 Husk of Nerub'enkan | 3 | 57 / 56 | 65 / 60 | 1g 94s 97c | stamina 15, defenseRating 8, blockRating 8 |
| 13534 Banshee Finger | 3 | 57 / 55 | 65 / 60 | 2g 35s 80c | spirit 8, spellPower 9 |
| 13938 Bonecreeper Stylus | 3 | 57 / 57 | 65 / 60 | 2g 29s 4c | intellect 6, stamina 5, spellPower 10 |
| 13944 Tombstone Breastplate | 3 | 57 / 57 | 65 / 60 | 1g 56s 23c | agility 10, stamina 15, dodgeRating 6, expertiseRating 4, spellPower 12 |
| 13950 Detention Strap | 3 | 57 / 57 | 65 / 60 | 95s 84c | strength 10, intellect 10, stamina 10, hitRating 6, spellPower 13 |
| 13951 Vigorsteel Vambraces | 3 | 57 / 57 | 65 / 60 | 1g 12s 87c | strength 5, stamina 11, defenseRating 4, dodgeRating 5 |
| 13952 Iceblade Hacker | 3 | 57 / 57 | 65 / 60 | 3g 30s 31c | stamina 5, expertiseRating 6, attackPower 15 |
| 13953 Silent Fang | 3 | 57 / 57 | 65 / 60 | 3g 31s 47c | stamina 6, hitRating 7 |
| 13954 Verdant Footpads | 3 | 57 / 56 | 65 / 60 | 1g 23s 5c | intellect 3, stamina 5, spellPower 27 |
| 13955 Stoneform Shoulders | 3 | 57 / 56 | 65 / 60 | 1g 72s 55c | stamina 16, defenseRating 10 |
| 13956 Clutch of Andros | 3 | 57 / 56 | 65 / 60 | 1g 32s 18c | stamina 6, hitRating 9, critRating 9, hasteRating 9, spellPower 8 |
| 13957 Gargoyle Slashers | 3 | 57 / 56 | 65 / 60 | 1g 50s 2c | agility 8, strength 11, stamina 8, critRating 10 |
| 13960 Heart of the Fiend | 3 | 57 / 56 | 65 / 60 | 1g 28s 29c | intellect 4, spirit 12, stamina 4, spellPower 12 |
| 13964 Witchblade | 3 | 57 / 57 | 65 / 60 | 3g 12s 42c | spirit 9, stamina 10, hitRating 7, spellPower 34 |
| 13967 Windreaver Greaves | 3 | 57 / 56 | 65 / 60 | 1g 40s 86c | agility 14, stamina 9, hitRating 8, expertiseRating 7 |
| 13969 Loomguard Armbraces | 3 | 57 / 56 | 65 / 60 | 96s 69c | intellect 5, stamina 5, hitRating 11, spellPower 11 |
| 13983 Gravestone War Axe | 3 | 57 / 57 | 65 / 60 | 3g 89s 1c | agility 17, stamina 11, hitRating 8, critRating 11 |
| 14024 Frightalon | 3 | 57 / 56 | 65 / 60 | 3g 16s 40c | agility 6, stamina 4, attackPower 8 |
| 14145 Cursed Felblade | 3 | 18 / 13 | 65 / 60 | 30s 97c |  |
| 14147 Cavedweller Bracers | 3 | 18 / 13 | 65 / 60 | 9s 36c | strength 7, stamina 9 |
| 14148 Crystalline Cuffs | 3 | 18 / 13 | 65 / 60 | 6s 27c | intellect 6, spirit 6, spellPower 12 |
| 14149 Subterranean Cape | 3 | 18 / 13 | 65 / 60 | 9s 43c | agility 8, strength 8 |
| 14150 Robe of Evocation | 3 | 18 / 13 | 65 / 60 | 12s 62c | intellect 12, stamina 10, critRating 12 |
| 14151 Chanting Blade | 3 | 18 / 13 | 65 / 60 | 31s 68c | agility 9, stamina 6 |
| 14340 Freezing Lich Robes | 3 | 57 / 57 | 65 / 60 | 1g 26s 91c | intellect 11, stamina 11, hitRating 4, hasteRating 6, spellPower 22 |
| 14487 Bonechill Hammer | 3 | 57 / 57 | 65 / 60 | 3g 10s 15c | strength 4, intellect 3, stamina 4, spellPower 7 |
| 14502 Frostbite Girdle | 3 | 57 / 57 | 65 / 60 | 1g 52s 12c | agility 12, stamina 11, dodgeRating 8, spellPower 14 |
| 14503 Death's Clutch | 3 | 57 / 57 | 65 / 60 | 1g 14s 52c | agility 10, stamina 11, critRating 7, attackPower 20 |
| 14522 Maelstrom Leggings | 3 | 57 / 57 | 65 / 60 | 1g 82s 50c | intellect 13, stamina 11, critRating 14, spellPower 18 |
| 14525 Boneclenched Gauntlets | 3 | 57 / 57 | 65 / 60 | 1g 8s 32c | strength 8, stamina 10, defenseRating 7, blockRating 9, expertiseRating 5, spellPower 12 |
| 14528 Rattlecage Buckler | 3 | 57 / 57 | 65 / 60 | 1g 99s 19c | intellect 7, stamina 9, defenseRating 11, spellPower 18 |
| 14531 Frightskull Shaft | 3 | 57 / 54 | 65 / 60 | 3g 74s 32c | agility 14, stamina 11, hitRating 8, spellPower 16 |
| 14536 Bonebrace Hauberk | 3 | 57 / 56 | 65 / 60 | 1g 94s 78c | stamina 10, hitRating 6, attackPower 32, armorPenetrationRating 11 |
| 14537 Corpselight Greaves | 3 | 57 / 57 | 65 / 60 | 1g 73s 5c | stamina 14, defenseRating 5, parryRating 8 |
| 14538 Deadwalker Mantle | 3 | 57 / 57 | 65 / 60 | 99s 43c | intellect 5, stamina 7, critRating 9, hasteRating 6, spellPower 10, spellPenetration 14 |
| 14539 Bone Ring Helm | 3 | 57 / 57 | 65 / 60 | 1g 24s 73c | agility 13, stamina 17, hitRating 8, expertiseRating 4, attackPower 14 |
| 14541 Barovian Family Sword | 3 | 57 / 56 | 65 / 60 | 4g 12s 99c | stamina 11, critRating 10, expertiseRating 5, attackPower 16, armorPenetrationRating 8 |
| 14543 Darkshade Gloves | 3 | 57 / 57 | 65 / 60 | 1g 22s 13c | intellect 5, stamina 5, hitRating 8, hasteRating 8, spellPower 13 |
| 14545 Ghostloom Leggings | 3 | 57 / 57 | 65 / 60 | 1g 53s 83c | intellect 16, stamina 10, manaRegen 17, spellPower 28 |
| 14548 Royal Cap Spaulders | 3 | 57 / 57 | 65 / 60 | 1g 44s 48c | intellect 14, stamina 12, manaRegen 17, spellPower 18 |
| 14576 Ebon Hilt of Marduk | 3 | 57 / 54 | 65 / 60 | 3g 4s 82c | agility 9, stamina 8, hasteRating 7 |
| 14577 Skullsmoke Pants | 3 | 57 / 56 | 65 / 60 | 1g 30s 28c | intellect 15, stamina 12, critRating 5, manaRegen 14, spellPower 20 |
| 14611 Bloodmail Hauberk | 3 | 57 / 56 | 65 / 60 | 1g 96s 21c | agility 13, intellect 5, stamina 11, critRating 7, spellPower 15 |
| 14612 Bloodmail Legguards | 3 | 57 / 56 | 65 / 60 | 1g 96s 89c | agility 12, intellect 8, stamina 12, hitRating 10, spellPower 14 |
| 14614 Bloodmail Belt | 3 | 57 / 56 | 65 / 60 | 99s 15c | agility 10, intellect 6, stamina 10, hitRating 7, spellPower 12 |
| 14615 Bloodmail Gauntlets | 3 | 57 / 56 | 65 / 60 | 90s 3c | agility 10, intellect 7, stamina 10, expertiseRating 7, spellPower 12 |
| 14616 Bloodmail Boots | 3 | 57 / 56 | 65 / 60 | 1g 36s 16c | agility 9, intellect 6, stamina 9, hitRating 4, expertiseRating 4, spellPower 11 |
| 14620 Deathbone Girdle | 3 | 57 / 56 | 65 / 60 | 1g 7s 67c | strength 6, intellect 6, stamina 12, defenseRating 9, spellPower 7 |
| 14621 Deathbone Sabatons | 3 | 57 / 56 | 65 / 60 | 1g 60s 89c | strength 4, stamina 11, defenseRating 4, parryRating 3 |
| 14622 Deathbone Gauntlets | 3 | 57 / 56 | 65 / 60 | 1g 8s 49c | strength 6, intellect 4, stamina 10, defenseRating 6, expertiseRating 4, spellPower 7 |
| 14623 Deathbone Legguards | 3 | 57 / 56 | 65 / 60 | 2g 16s 56c | strength 5, intellect 4, stamina 12, defenseRating 8, hitRating 4, spellPower 11 |
| 14624 Deathbone Chestplate | 3 | 57 / 56 | 65 / 60 | 2g 17s 35c | strength 5, intellect 3, stamina 12, defenseRating 6, spellPower 9 |
| 14626 Necropile Robe | 3 | 57 / 56 | 65 / 60 | 1g 25s 13c | spirit 12, stamina 15, critRating 7, hasteRating 7, spellPower 14 |
| 14629 Necropile Cuffs | 3 | 57 / 56 | 65 / 60 | 1g 29s 86c | intellect 6, spirit 7, stamina 6, spellPower 11 |
| 14631 Necropile Boots | 3 | 57 / 56 | 65 / 60 | 98s 9c | intellect 5, spirit 8, stamina 11, critRating 4, hasteRating 4, spellPower 10 |
| 14632 Necropile Leggings | 3 | 57 / 56 | 65 / 60 | 1g 31s 25c | intellect 8, spirit 10, stamina 12, hitRating 7, hasteRating 5, spellPower 12 |
| 14633 Necropile Mantle | 3 | 57 / 56 | 65 / 60 | 98s 79c | intellect 5, spirit 9, stamina 9, hitRating 5, critRating 5, spellPower 10 |
| 14636 Cadaverous Belt | 3 | 57 / 56 | 65 / 60 | 1g 50s 60c | agility 8, stamina 12, dodgeRating 7, hitRating 5 |
| 14637 Cadaverous Armor | 3 | 57 / 56 | 65 / 60 | 1g 51s 19c | agility 8, stamina 14, dodgeRating 5, hitRating 4, expertiseRating 4 |
| 14638 Cadaverous Leggings | 3 | 57 / 56 | 65 / 60 | 1g 51s 77c | agility 11, stamina 14, dodgeRating 7, critRating 5 |
| 14640 Cadaverous Gloves | 3 | 57 / 56 | 65 / 60 | 1g 52s 92c | agility 10, stamina 12, dodgeRating 7 |
| 14641 Cadaverous Walkers | 3 | 57 / 56 | 65 / 60 | 1g 15s 13c | agility 7, stamina 11, dodgeRating 4, hitRating 3 |
| 15104 Wingborne Boots | 3 | 39 / 30 | 65 / 60 | 54s 52c | intellect 7, spirit 13, spellPower 12 |
| 15107 Orb of Noh'Orahil | 3 | 40 / 35 | 65 / 60 | 54s 52c | intellect 8 |
| 15108 Orb of Dar'Orahil | 3 | 40 / 35 | 65 / 60 | 54s 52c | intellect 8 |
| 16039 Ta'Kierthan Songblade | 3 | 57 / 52 | 65 / 60 | 4g 46s 65c |  |
| 16608 Aquarius Belt | 3 | 21 / 20 | 65 / 60 | 12s 87c | hitRating 6, critRating 8 |
| 16666 Vest of Elements | 3 | 57 / 58 | 65 / 60 | 2g 2s 30c | intellect 11, stamina 15, hitRating 4, critRating 12, spellPower 16 |
| 16667 Coif of Elements | 3 | 57 / 57 | 65 / 60 | 1g 50s 22c | intellect 10, stamina 12, hitRating 6, critRating 12, spellPower 17 |
| 16668 Kilt of Elements | 3 | 57 / 56 | 65 / 60 | 1g 84s 34c | intellect 10, stamina 12, hitRating 7, critRating 9, spellPower 18 |
| 16669 Pauldrons of Elements | 3 | 57 / 55 | 65 / 60 | 1g 37s 47c | intellect 8, stamina 9, critRating 9, spellPower 14 |
| 16670 Boots of Elements | 3 | 57 / 54 | 65 / 60 | 1g 31s 42c | intellect 5, stamina 11, critRating 9, spellPower 15 |
| 16671 Bindings of Elements | 3 | 57 / 52 | 65 / 60 | 1g 57s 33c | intellect 7, stamina 8, critRating 6, spellPower 10 |
| 16672 Gauntlets of Elements | 3 | 57 / 54 | 65 / 60 | 87s 87c | intellect 8, stamina 12, hitRating 5, critRating 7, spellPower 15 |
| 16673 Cord of Elements | 3 | 57 / 53 | 65 / 60 | 1g 68s 1c | intellect 8, stamina 7, hitRating 4, critRating 9, spellPower 14 |
| 16674 Beaststalker's Tunic | 3 | 57 / 58 | 65 / 60 | 1g 93s 71c | agility 11, intellect 8, stamina 15, critRating 7, attackPower 18 |
| 16675 Beaststalker's Boots | 3 | 57 / 54 | 65 / 60 | 1g 33s 88c | agility 9, intellect 5, stamina 11, hitRating 6, attackPower 14 |
| 16676 Beaststalker's Gloves | 3 | 57 / 54 | 65 / 60 | 89s 18c | agility 8, intellect 8, stamina 12, hitRating 7, attackPower 16 |
| 16677 Beaststalker's Cap | 3 | 57 / 57 | 65 / 60 | 1g 44s 92c | agility 14, intellect 8, stamina 12, hitRating 7, attackPower 18 |
| 16678 Beaststalker's Pants | 3 | 57 / 56 | 65 / 60 | 1g 91s 30c | agility 11, intellect 8, stamina 12, hitRating 6, critRating 5, attackPower 16 |
| 16679 Beaststalker's Mantle | 3 | 57 / 55 | 65 / 60 | 1g 42s 64c | agility 8, intellect 7, stamina 9, hitRating 7, attackPower 16 |
| 16680 Beaststalker's Belt | 3 | 57 / 53 | 65 / 60 | 1g 72s 35c | agility 10, intellect 6, stamina 7, hitRating 8, attackPower 13 |
| 16681 Beaststalker's Bindings | 3 | 57 / 52 | 65 / 60 | 1g 63s 19c | agility 8, stamina 7, attackPower 14 |
| 16682 Magister's Boots | 3 | 57 / 54 | 65 / 60 | 91s 14c | intellect 13, stamina 11, critRating 5, hasteRating 3, spellPower 13 |
| 16683 Magister's Bindings | 3 | 57 / 52 | 65 / 60 | 1g 9s 57c | intellect 7, stamina 8, critRating 6, spellPower 9 |
| 16684 Magister's Gloves | 3 | 57 / 54 | 65 / 60 | 1g 13s 67c | intellect 14, stamina 12, hitRating 5, spellPower 16 |
| 16685 Magister's Belt | 3 | 57 / 53 | 65 / 60 | 1g 8s 68c | intellect 12, stamina 7, hitRating 5, critRating 5, spellPower 14 |
| 16686 Magister's Crown | 3 | 57 / 57 | 65 / 60 | 92s 73c | intellect 18, stamina 12, hitRating 5, critRating 7, spellPower 18 |
| 16687 Magister's Leggings | 3 | 57 / 56 | 65 / 60 | 1g 22s 41c | intellect 12, stamina 12, hitRating 5, critRating 6, hasteRating 5, spellPower 16 |
| 16688 Magister's Robes | 3 | 57 / 58 | 65 / 60 | 1g 26s 26c | intellect 18, stamina 15, hitRating 5, hasteRating 4, spellPower 18 |
| 16689 Magister's Mantle | 3 | 57 / 55 | 65 / 60 | 91s 23c | intellect 7, stamina 9, critRating 6, hasteRating 5, spellPower 13 |
| 16690 Devout Robe | 3 | 57 / 58 | 65 / 60 | 1g 27s 22c | intellect 8, spirit 10, stamina 15, critRating 6, hasteRating 6, spellPower 15 |
| 16691 Devout Sandals | 3 | 57 / 54 | 65 / 60 | 87s 54c | intellect 7, spirit 8, stamina 11, hasteRating 5, spellPower 12 |
| 16692 Devout Gloves | 3 | 57 / 54 | 65 / 60 | 1g 17s 15c | intellect 5, spirit 10, stamina 12, critRating 7, spellPower 12 |
| 16693 Devout Crown | 3 | 57 / 57 | 65 / 60 | 95s 19c | intellect 8, spirit 15, stamina 12, critRating 9, spellPower 14 |
| 16694 Devout Skirt | 3 | 57 / 56 | 65 / 60 | 1g 25s 66c | intellect 7, spirit 12, stamina 12, critRating 9, spellPower 14 |
| 16695 Devout Mantle | 3 | 57 / 55 | 65 / 60 | 93s 28c | intellect 13, spirit 12, stamina 9, spellPower 13 |
| 16696 Devout Belt | 3 | 57 / 53 | 65 / 60 | 1g 13s 23c | intellect 9, spirit 11, stamina 7, critRating 5, spellPower 12 |
| 16697 Devout Bracers | 3 | 57 / 52 | 65 / 60 | 1g 7s 22c | intellect 4, spirit 8, stamina 8, spellPower 10 |
| 16698 Dreadmist Mask | 3 | 57 / 57 | 65 / 60 | 96s 95c | intellect 9, stamina 12, hitRating 5, hasteRating 7, spellPower 20 |
| 16699 Dreadmist Leggings | 3 | 57 / 56 | 65 / 60 | 1g 27s 97c | intellect 7, stamina 12, hitRating 7, critRating 9, spellPower 20 |
| 16700 Dreadmist Robe | 3 | 57 / 58 | 65 / 60 | 1g 35s 41c | intellect 8, stamina 15, hitRating 5, critRating 5, hasteRating 5, spellPower 18 |
| 16701 Dreadmist Mantle | 3 | 57 / 55 | 65 / 60 | 97s 82c | intellect 9, stamina 9, hitRating 6, spellPower 17 |
| 16702 Dreadmist Belt | 3 | 57 / 53 | 65 / 60 | 1g 7s 41c | intellect 5, stamina 7, critRating 5, hasteRating 4, spellPower 18 |
| 16703 Dreadmist Bracers | 3 | 57 / 52 | 65 / 60 | 1g 1s 73c | intellect 6, stamina 8, hasteRating 4, spellPower 10 |
| 16704 Dreadmist Sandals | 3 | 57 / 54 | 65 / 60 | 1g 70s 49c | intellect 5, stamina 11, hitRating 5, hasteRating 4, spellPower 15 |
| 16705 Dreadmist Wraps | 3 | 57 / 54 | 65 / 60 | 1g 14s 10c | intellect 8, stamina 12, hitRating 6, spellPower 19 |
| 16706 Wildheart Vest | 3 | 57 / 58 | 65 / 60 | 1g 56s 62c | intellect 10, spirit 11, stamina 15, hasteRating 8, spellPower 15 |
| 16707 Shadowcraft Cap | 3 | 57 / 57 | 65 / 60 | 1g 16s 33c | agility 15, stamina 13, critRating 10, attackPower 18 |
| 16708 Shadowcraft Spaulders | 3 | 57 / 55 | 65 / 60 | 1g 13s 60c | agility 10, stamina 11, hitRating 6, critRating 6, expertiseRating 5 |
| 16709 Shadowcraft Pants | 3 | 57 / 56 | 65 / 60 | 1g 54s 16c | agility 18, stamina 10, hitRating 9, critRating 8 |
| 16710 Shadowcraft Bracers | 3 | 57 / 52 | 65 / 60 | 1g 30s 58c | agility 11, stamina 8, critRating 6 |
| 16711 Shadowcraft Boots | 3 | 57 / 54 | 65 / 60 | 1g 9s 41c | agility 14, stamina 9, hitRating 6, critRating 7 |
| 16712 Shadowcraft Gloves | 3 | 57 / 54 | 65 / 60 | 1g 46s 43c | agility 11, stamina 8, hitRating 8, attackPower 14 |
| 16713 Shadowcraft Belt | 3 | 57 / 53 | 65 / 60 | 1g 39s 96c | agility 11, stamina 9, expertiseRating 6, attackPower 14 |
| 16714 Wildheart Bracers | 3 | 57 / 52 | 65 / 60 | 1g 32s 53c | spirit 6, stamina 8, hasteRating 5, spellPower 8 |
| 16715 Wildheart Boots | 3 | 57 / 54 | 65 / 60 | 1g 11s 4c | intellect 8, spirit 7, stamina 11, hasteRating 6, spellPower 12 |
| 16716 Wildheart Belt | 3 | 57 / 53 | 65 / 60 | 1g 45s 26c | intellect 7, spirit 8, stamina 7, critRating 5, hasteRating 5, spellPower 10 |
| 16717 Wildheart Gloves | 3 | 57 / 54 | 65 / 60 | 1g 53s 6c | intellect 7, spirit 11, stamina 12, hasteRating 5, spellPower 12 |
| 16718 Wildheart Spaulders | 3 | 57 / 55 | 65 / 60 | 1g 20s 97c | intellect 6, spirit 11, stamina 9, hasteRating 6, spellPower 10 |
| 16719 Wildheart Kilt | 3 | 57 / 56 | 65 / 60 | 1g 64s 13c | intellect 9, spirit 11, stamina 12, critRating 5, hasteRating 6, spellPower 13 |
| 16720 Wildheart Cowl | 3 | 57 / 57 | 65 / 60 | 1g 25s 23c | intellect 7, spirit 15, stamina 12, hasteRating 8, spellPower 15 |
| 16721 Shadowcraft Tunic | 3 | 57 / 58 | 65 / 60 | 1g 69s 83c | agility 16, stamina 11, hitRating 3, expertiseRating 3, attackPower 16 |
| 16722 Lightforge Bracers | 3 | 57 / 52 | 65 / 60 | 89s 16c | strength 8, intellect 3, stamina 8, spellPower 8 |
| 16723 Lightforge Belt | 3 | 57 / 53 | 65 / 60 | 94s 88c | strength 11, intellect 6, stamina 11, hitRating 5, spellPower 9 |
| 16724 Lightforge Gauntlets | 3 | 57 / 54 | 65 / 60 | 1g 0s 1c | strength 10, intellect 6, stamina 9, hitRating 7, spellPower 9 |
| 16725 Lightforge Boots | 3 | 57 / 54 | 65 / 60 | 1g 49s 44c | strength 10, intellect 5, stamina 9, hitRating 6, spellPower 9 |
| 16726 Lightforge Breastplate | 3 | 57 / 58 | 65 / 60 | 2g 19s 24c | strength 12, intellect 6, stamina 12, hitRating 8, spellPower 14 |
| 16727 Lightforge Helm | 3 | 57 / 57 | 65 / 60 | 1g 62s 54c | strength 12, intellect 6, stamina 11, critRating 8, spellPower 16 |
| 16728 Lightforge Legplates | 3 | 57 / 56 | 65 / 60 | 2g 14s 99c | strength 10, intellect 7, stamina 10, hitRating 6, critRating 5, spellPower 13 |
| 16729 Lightforge Spaulders | 3 | 57 / 55 | 65 / 60 | 1g 59s 30c | strength 10, intellect 4, stamina 10, hitRating 6, spellPower 9 |
| 16730 Breastplate of Valor | 3 | 57 / 58 | 65 / 60 | 2g 22s 57c | strength 13, stamina 11, hitRating 5, critRating 6, expertiseRating 4 |
| 16731 Helm of Valor | 3 | 57 / 57 | 65 / 60 | 1g 65s 0c | strength 14, stamina 13, expertiseRating 6, armorPenetrationRating 8 |
| 16732 Legplates of Valor | 3 | 57 / 56 | 65 / 60 | 2g 24s 6c | strength 14, stamina 11, hitRating 6, armorPenetrationRating 7 |
| 16733 Spaulders of Valor | 3 | 57 / 55 | 65 / 60 | 1g 66s 2c | strength 10, stamina 9, hitRating 7, critRating 6 |
| 16734 Boots of Valor | 3 | 57 / 54 | 65 / 60 | 1g 58s 69c | strength 11, stamina 10, hitRating 6, expertiseRating 4 |
| 16735 Bracers of Valor | 3 | 57 / 52 | 65 / 60 | 96s 12c | strength 9, stamina 7, critRating 5 |
| 16736 Belt of Valor | 3 | 57 / 53 | 65 / 60 | 1g 2s 25c | strength 11, stamina 10, critRating 5, armorPenetrationRating 6 |
| 16737 Gauntlets of Valor | 3 | 57 / 54 | 65 / 60 | 1g 7s 74c | strength 10, stamina 8, critRating 6, expertiseRating 7 |
| 16886 Outlaw Sabre | 3 | 30 / 21 | 65 / 60 | 1g 37s 31c | attackPower 20 |
| 16887 Witch's Finger | 3 | 30 / 21 | 65 / 60 | 39s 77c | intellect 7, stamina 4 |
| 16975 Warsong Sash | 3 | 27 / 22 | 65 / 60 | 20s 34c | intellect 17, stamina 8 |
| 16977 Warsong Boots | 3 | 27 / 22 | 65 / 60 | 38s 41c | agility 11, stamina 8 |
| 16978 Warsong Gauntlets | 3 | 27 / 22 | 65 / 60 | 30s 84c | strength 14, stamina 4 |
| 17050 Chan's Imperial Robes | 3 | 52 / 47 | 65 / 60 | 1g 56s 71c | intellect 9, spirit 10, stamina 20 |
| 17054 Joonho's Mercy | 3 | 50 / 45 | 65 / 60 | 1g 79s 93c |  |
| 17055 Changuk Smasher | 3 | 50 / 45 | 65 / 60 | 1g 80s 58c | intellect 8, spirit 7, stamina 8 |
| 17061 Juno's Shadow | 3 | 57 / 53 | 65 / 60 | 1g 61s 10c | stamina 3, hasteRating 9, spellPower 11 |
| 17705 Thrash Blade | 3 | 53 / 45 | 65 / 60 | 2g 73s 79c |  |
| 17707 Gemshard Heart | 3 | 54 / 48 | 65 / 60 | 1g 16s 31c | intellect 9, spirit 6, stamina 10 |
| 17710 Charstone Dirk | 3 | 54 / 48 | 65 / 60 | 2g 21s 77c | intellect 21, manaRegen 5 |
| 17711 Elemental Rockridge Leggings | 3 | 54 / 48 | 65 / 60 | 1g 55s 80c | strength 20, stamina 18, critRating 10 |
| 17713 Blackstone Ring | 3 | 54 / 48 | 65 / 60 | 1g 46s 41c | stamina 7, hitRating 6, attackPower 11 |
| 17714 Bracers of the Stone Princess | 3 | 54 / 48 | 65 / 60 | 1g 38s 58c | intellect 5, stamina 6, attackPower 30 |
| 17715 Eye of Theradras | 3 | 54 / 48 | 65 / 60 | 1g 39s 7c | intellect 18, spirit 11, stamina 13 |
| 17717 Megashot Rifle | 3 | 53 / 48 | 65 / 60 | 1g 65s 16c | hitRating 5, attackPower 19 |
| 17718 Gizlock's Hypertech Buckler | 3 | 53 / 48 | 65 / 60 | 1g 41s 44c | intellect 13, stamina 6, manaRegen 6 |
| 17719 Inventor's Focal Sword | 3 | 53 / 48 | 65 / 60 | 2g 0s 66c | critRating 15 |
| 17728 Albino Crocscale Boots | 3 | 53 / 48 | 65 / 60 | 1g 55s 73c | agility 20, stamina 5, hitRating 5 |
| 17730 Gatorbite Axe | 3 | 53 / 48 | 65 / 60 | 2g 68s 45c |  |
| 17732 Rotgrip Mantle | 3 | 53 / 48 | 65 / 60 | 1g 29s 79c | intellect 20, spirit 15 |
| 17734 Helm of the Mountain | 3 | 53 / 48 | 65 / 60 | 1g 14s 16c | stamina 15, defenseRating 15 |
| 17736 Rockgrip Gauntlets | 3 | 53 / 48 | 65 / 60 | 1g 31s 65c | intellect 11, stamina 10, attackPower 28 |
| 17737 Cloud Stone | 3 | 53 / 48 | 65 / 60 | 1g 1s 64c | intellect 9, spirit 10 |
| 17738 Claw of Celebras | 3 | 52 / 46 | 65 / 60 | 2g 8s 45c |  |
| 17739 Grovekeeper's Drape | 3 | 52 / 46 | 65 / 60 | 1g 13s 57c | agility 10, stamina 12 |
| 17740 Soothsayer's Headdress | 3 | 52 / 46 | 65 / 60 | 1g 42s 52c | intellect 8, stamina 7, spellPower 29 |
| 17741 Nature's Embrace | 3 | 51 / 46 | 65 / 60 | 54s 52c | manaRegen 15, spellPower 34 |
| 17742 Fungus Shroud Armor | 3 | 51 / 46 | 65 / 60 | 90s 32c | agility 25, stamina 10 |
| 17743 Resurgence Rod | 3 | 53 / 45 | 65 / 60 | 3g 39s 57c | manaRegen 26 |
| 17744 Heart of Noxxion | 3 | 51 / 46 | 65 / 60 | 90s 31c |  |
| 17745 Noxious Shooter | 3 | 51 / 46 | 65 / 60 | 1g 40s 75c | stamina 7, critRating 5 |
| 17746 Noxxion's Shackles | 3 | 51 / 46 | 65 / 60 | 1g 32s 61c | strength 15, stamina 5 |
| 17748 Vinerot Sandals | 3 | 51 / 46 | 65 / 60 | 1g 13s 85c | intellect 11, spirit 12, spellPower 14 |
| 17749 Phytoskin Spaulders | 3 | 51 / 46 | 65 / 60 | 1g 42s 82c | agility 16, strength 10, stamina 10 |
| 17750 Chloromesh Girdle | 3 | 51 / 46 | 65 / 60 | 54s 52c | spellPower 26 |
| 17751 Brusslehide Leggings | 3 | 51 / 46 | 65 / 60 | 95s 91c | intellect 22, stamina 14 |
| 17752 Satyr's Lash | 3 | 50 / 44 | 65 / 60 | 1g 79s 91c |  |
| 17753 Verdant Keeper's Aim | 3 | 53 / 45 | 65 / 60 | 2g 17s 6c |  |
| 17754 Infernal Trickster Leggings | 3 | 50 / 44 | 65 / 60 | 1g 8s 71c | agility 20, intellect 9, hitRating 9 |
| 17755 Satyrmane Sash | 3 | 50 / 44 | 65 / 60 | 72s 74c | intellect 16, stamina 10, spellPower 12 |
| 17766 Princess Theradras' Scepter | 3 | 54 / 48 | 65 / 60 | 2g 80s 40c |  |
| 17767 Bloomsprout Headpiece | 3 | 51 / 46 | 65 / 60 | 1g 70s 13c | agility 10, stamina 18, attackPower 36 |
| 17943 Fist of Stone | 3 | 53 / 48 | 65 / 60 | 2g 20s 22c |  |
| 18043 Coal Miner Boots | 3 | 57 / 52 | 65 / 60 | 96s 85c | strength 11, stamina 9, hitRating 4, spellPower 16 |
| 18044 Hurley's Tankard | 3 | 57 / 52 | 65 / 60 | 3g 45s 65c | stamina 7, critRating 12, hasteRating 8, manaRegen 29 |
| 18047 Flame Walkers | 3 | 57 / 57 | 65 / 60 | 1g 42s 35c | agility 12, stamina 8, hitRating 5, critRating 6, spellPower 14 |
| 18048 Mastersmith's Hammer | 3 | 57 / 55 | 65 / 60 | 3g 7s 53c | intellect 18, stamina 14, manaRegen 6, spellPower 33 |
| 18082 Zum'rah's Vexing Cane | 3 | 47 / 42 | 65 / 60 | 1g 76s 1c | intellect 14, stamina 13, spellPower 48 |
| 18083 Jumanza Grips | 3 | 47 / 42 | 65 / 60 | 56s 53c | intellect 10, spirit 10, stamina 10 |
| 18102 Dragonrider Boots | 3 | 57 / 58 | 65 / 60 | 96s 53c | intellect 15, stamina 9, manaRegen 15, spellPower 18, spellPenetration 7 |
| 18103 Band of Rumination | 3 | 57 / 58 | 65 / 60 | 1g 52s 53c | stamina 7, critRating 8, spellPower 12, spellPenetration 12 |
| 18104 Feralsurge Girdle | 3 | 57 / 58 | 65 / 60 | 97s 23c | intellect 15, stamina 12, manaRegen 14, spellPower 16 |
| 18289 Barbed Thorn Necklace | 3 | 57 / 51 | 65 / 60 | 97s 1c | intellect 9, stamina 5, critRating 10, spellPower 8 |
| 18295 Phasing Boots | 3 | 57 / 50 | 65 / 60 | 1g 44s 78c | intellect 5, stamina 5, spellPower 10 |
| 18296 Marksman Bands | 3 | 57 / 51 | 65 / 60 | 1g 54s 3c | agility 10, stamina 5, hitRating 13 |
| 18298 Unbridled Leggings | 3 | 57 / 51 | 65 / 60 | 1g 29s 28c | agility 11, stamina 13, dodgeRating 7, expertiseRating 5, spellPower 14 |
| 18301 Lethtendris's Wand | 3 | 57 / 53 | 65 / 60 | 2g 44s 69c | spellPower 13 |
| 18302 Band of Vigor | 3 | 57 / 53 | 65 / 60 | 75s 31c | stamina 10, hitRating 7, attackPower 27 |
| 18305 Breakwater Legguards | 3 | 57 / 53 | 65 / 60 | 1g 57s 24c | strength 12, stamina 15, parryRating 16 |
| 18306 Gloves of Shadowy Mist | 3 | 57 / 53 | 65 / 60 | 90s 19c | stamina 12, spellPower 14 |
| 18307 Riptide Shoes | 3 | 57 / 53 | 65 / 60 | 1g 39s 54c | intellect 15, spellPower 17 |
| 18308 Clever Hat | 3 | 57 / 53 | 65 / 60 | 87s 54c | intellect 8, stamina 7, hitRating 7, spellPower 18 |
| 18309 Gloves of Restoration | 3 | 57 / 54 | 65 / 60 | 1g 47s 61c | intellect 5, stamina 6, critRating 7, hasteRating 9, spellPower 12 |
| 18310 Fiendish Machete | 3 | 57 / 54 | 65 / 60 | 2g 96s 29c | agility 6, hitRating 3, attackPower 7 |
| 18311 Quel'dorei Channeling Rod | 3 | 57 / 53 | 65 / 60 | 4g 72s 4c | intellect 18, stamina 21, hitRating 12, critRating 17, spellPower 48 |
| 18312 Energized Chestplate | 3 | 57 / 54 | 65 / 60 | 2g 8s 94c | strength 7, intellect 6, stamina 14, defenseRating 6, expertiseRating 4, spellPower 8 |
| 18313 Helm of Awareness | 3 | 57 / 53 | 65 / 60 | 1g 49s 50c | strength 10, stamina 18, dodgeRating 15 |
| 18314 Ring of Demonic Guile | 3 | 57 / 54 | 65 / 60 | 1g 21s 0c | stamina 4, hitRating 7, critRating 10, spellPower 10 |
| 18315 Ring of Demonic Potency | 3 | 57 / 54 | 65 / 60 | 1g 21s 0c | strength 7, stamina 11, defenseRating 6, blockValue 8 |
| 18317 Tempest Talisman | 3 | 57 / 53 | 65 / 60 | 1g 25s 3c | agility 10, intellect 6, stamina 6, spellPower 11 |
| 18318 Merciful Greaves | 3 | 57 / 54 | 65 / 60 | 1g 37s 86c | agility 12, intellect 10, stamina 9, hitRating 4, spellPower 11 |
| 18319 Fervent Helm | 3 | 57 / 53 | 65 / 60 | 1g 31s 18c | stamina 8, hitRating 9, critRating 13, healthRegen 7 |
| 18321 Energetic Rod | 3 | 57 / 54 | 65 / 60 | 3g 8s 25c | intellect 8, hasteRating 11, spellPower 28 |
| 18322 Waterspout Boots | 3 | 57 / 53 | 65 / 60 | 1g 10s 48c | intellect 5, spirit 17, stamina 5, spellPower 15 |
| 18323 Satyr's Bow | 3 | 57 / 53 | 65 / 60 | 2g 74s 91c | strength 5, hitRating 7 |
| 18324 Waveslicer | 3 | 57 / 53 | 65 / 60 | 4g 59s 92c | agility 16, intellect 8, stamina 13, critRating 14, expertiseRating 5 |
| 18325 Felhide Cap | 3 | 57 / 53 | 65 / 60 | 1g 3s 86c | agility 16, stamina 19, dodgeRating 6, spellPower 17 |
| 18326 Razor Gauntlets | 3 | 57 / 54 | 65 / 60 | 1g 2s 75c | stamina 12, defenseRating 9, hitRating 6, expertiseRating 3 |
| 18327 Whipvine Cord | 3 | 57 / 54 | 65 / 60 | 1g 17s 20c | intellect 15, stamina 4, manaRegen 15, spellPower 21 |
| 18328 Shadewood Cloak | 3 | 57 / 54 | 65 / 60 | 88s 23c | stamina 9, expertiseRating 5, attackPower 25 |
| 18338 Wand of Arcane Potency | 3 | 57 / 54 | 65 / 60 | 3g 4s 97c | hasteRating 5, manaRegen 6, spellPower 7 |
| 18340 Eidolon Talisman | 3 | 57 / 54 | 65 / 60 | 1g 44s 27c | strength 6, stamina 13, defenseRating 8, blockValue 11 |
| 18344 Stonebark Gauntlets | 3 | 57 / 54 | 65 / 60 | 1g 44s 84c | agility 8, stamina 14, dodgeRating 5, expertiseRating 5 |
| 18345 Murmuring Ring | 3 | 57 / 55 | 65 / 60 | 1g 47s 27c | intellect 15, spellPower 16 |
| 18346 Threadbare Trousers | 3 | 57 / 55 | 65 / 60 | 1g 2s 16c | intellect 8, stamina 11, hitRating 10, critRating 14, spellPower 14 |
| 18347 Well Balanced Axe | 3 | 57 / 56 | 65 / 60 | 2g 59s 94c | agility 10, stamina 3, hitRating 3, expertiseRating 3 |
| 18349 Gauntlets of Accuracy | 3 | 57 / 56 | 65 / 60 | 1g 57s 11c | agility 14, stamina 5, hitRating 14, attackPower 7 |
| 18350 Amplifying Cloak | 3 | 57 / 56 | 65 / 60 | 1g 57s 69c | stamina 5, spellPower 21 |
| 18351 Magically Sealed Bracers | 3 | 57 / 56 | 65 / 60 | 1g 23s 80c | stamina 9, defenseRating 7, hitRating 7 |
| 18352 Petrified Bark Shield | 3 | 57 / 56 | 65 / 60 | 2g 25s 91c | stamina 7, defenseRating 6, blockValue 24 |
| 18353 Stoneflower Staff | 3 | 57 / 56 | 65 / 60 | 3g 32s 14c | intellect 10, spirit 30, stamina 18, critRating 18, spellPower 38 |
| 18354 Pimgib's Collar | 3 | 57 / 55 | 65 / 60 | 1g 74s 66c | critRating 11, spellPower 10 |
| 18370 Vigilance Charm | 3 | 57 / 57 | 65 / 60 | 1g 8s 6c | dodgeRating 19 |
| 18371 Mindtap Talisman | 3 | 57 / 56 | 65 / 60 | 1g 3s 69c | manaRegen 18, spellPower 11, spellPenetration 8 |
| 18372 Blade of the New Moon | 3 | 57 / 57 | 65 / 60 | 3g 30s 51c | intellect 15, critRating 7, spellPower 33 |
| 18373 Chestplate of Tranquility | 3 | 57 / 57 | 65 / 60 | 1g 65s 84c | intellect 5, spirit 10, stamina 5, hitRating 8, hasteRating 11, spellPower 13 |
| 18374 Flamescarred Shoulders | 3 | 57 / 57 | 65 / 60 | 1g 24s 81c | stamina 11, hitRating 6, attackPower 24, armorPenetrationRating 8 |
| 18375 Bracers of the Eclipse | 3 | 57 / 57 | 65 / 60 | 1g 67s 1c | agility 8, stamina 6, attackPower 20 |
| 18376 Timeworn Mace | 3 | 57 / 57 | 65 / 60 | 3g 35s 20c | strength 5, stamina 9, defenseRating 8, hitRating 7, expertiseRating 3 |
| 18377 Quickdraw Gloves | 3 | 57 / 57 | 65 / 60 | 1g 52s 20c | agility 9, stamina 13, dodgeRating 8, hitRating 8 |
| 18378 Silvermoon Leggings | 3 | 57 / 57 | 65 / 60 | 1g 83s 33c | agility 10, intellect 8, stamina 10, hitRating 6, critRating 6, spellPower 19 |
| 18379 Odious Greaves | 3 | 57 / 57 | 65 / 60 | 1g 38s 64c | agility 8, stamina 11, critRating 11, expertiseRating 5, spellPower 12 |
| 18380 Eldritch Reinforced Legplates | 3 | 57 / 57 | 65 / 60 | 2g 15s 54c | strength 13, stamina 11, critRating 10, attackPower 14 |
| 18381 Evil Eye Pendant | 3 | 57 / 57 | 65 / 60 | 1g 8s 18c | stamina 15, defenseRating 12, expertiseRating 3, spellPower 10 |
| 18382 Fluctuating Cloak | 3 | 57 / 57 | 65 / 60 | 93s 7c | stamina 14, dodgeRating 11, healthRegen 4 |
| 18383 Force Imbued Gauntlets | 3 | 57 / 56 | 65 / 60 | 1g 8s 13c | stamina 13, defenseRating 7, parryRating 7 |
| 18384 Bile-etched Spaulders | 3 | 57 / 57 | 65 / 60 | 1g 63s 81c | strength 5, intellect 5, stamina 10, defenseRating 7, spellPower 9 |
| 18385 Robe of Everlasting Night | 3 | 57 / 57 | 65 / 60 | 1g 25s 50c | intellect 8, spirit 5, stamina 6, hitRating 17, critRating 5, spellPower 15 |
| 18386 Padre's Trousers | 3 | 57 / 56 | 65 / 60 | 1g 24s 26c | intellect 11, stamina 7, hitRating 6, critRating 9, hasteRating 6, spellPower 15 |
| 18387 Brightspark Gloves | 3 | 57 / 55 | 65 / 60 | 1g 23s 1c | intellect 9, stamina 9, hitRating 8, critRating 8, hasteRating 10 |
| 18388 Stoneshatter | 3 | 57 / 57 | 65 / 60 | 2g 44s 33c | critRating 14 |
| 18389 Cloak of the Cosmos | 3 | 57 / 57 | 65 / 60 | 98s 8c | intellect 6, critRating 6, hasteRating 5, spellPower 8 |
| 18390 Tanglemoss Leggings | 3 | 57 / 57 | 65 / 60 | 1g 61s 82c | intellect 10, spirit 10, stamina 7, critRating 13, spellPower 17 |
| 18391 Eyestalk Cord | 3 | 57 / 57 | 65 / 60 | 1g 64s 65c | intellect 9, stamina 5, hitRating 19, spellPower 13 |
| 18392 Distracting Dagger | 3 | 57 / 57 | 65 / 60 | 3g 30s 47c | agility 6, stamina 8, expertiseRating 8 |
| 18393 Warpwood Binding | 3 | 57 / 56 | 65 / 60 | 98s 13c | agility 10, intellect 6, stamina 8, critRating 10, spellPower 12 |
| 18394 Demon Howl Wristguards | 3 | 57 / 57 | 65 / 60 | 99s 84c | agility 14, stamina 10, hitRating 6 |
| 18395 Emerald Flame Ring | 3 | 57 / 57 | 65 / 60 | 1g 83s 23c | spirit 7, stamina 6, hasteRating 9, spellPower 10 |
| 18396 Mind Carver | 3 | 57 / 57 | 65 / 60 | 3g 35s 17c | critRating 10, hasteRating 8, spellPower 28 |
| 18397 Elder Magus Pendant | 3 | 57 / 56 | 65 / 60 | 1g 12s 32c | stamina 7, hitRating 7, critRating 14, spellPenetration 11 |
| 18425 Kreeg's Mug | 3 | 57 / 55 | 65 / 60 | 55s 38c | spirit 11, stamina 7 |
| 18450 Robe of Combustion | 3 | 57 / 55 | 65 / 60 | 1g 6s 35c | intellect 7, critRating 23, spellPower 12 |
| 18451 Hyena Hide Belt | 3 | 57 / 55 | 65 / 60 | 1g 33s 42c | stamina 11, attackPower 23 |
| 18458 Modest Armguards | 3 | 57 / 55 | 65 / 60 | 1g 52s 66c | intellect 8, stamina 8, spellPower 17 |
| 18459 Gallant's Wristguards | 3 | 57 / 55 | 65 / 60 | 89s 90c | intellect 9, stamina 6, hasteRating 7, spellPower 9 |
| 18460 Unsophisticated Hand Cannon | 3 | 57 / 55 | 65 / 60 | 1g 92s 26c | strength 7 |
| 18462 Jagged Bone Fist | 3 | 57 / 55 | 65 / 60 | 2g 58s 24c | strength 9, stamina 7, expertiseRating 4 |
| 18463 Ogre Pocket Knife | 3 | 57 / 55 | 65 / 60 | 2g 59s 20c | stamina 6, critRating 4, hasteRating 4, attackPower 14 |
| 18464 Gordok Nose Ring | 3 | 57 / 55 | 65 / 60 | 1g 45s 68c | strength 5, stamina 9, expertiseRating 10, spellPower 9 |
| 18475 Oddly Magical Belt | 3 | 57 / 55 | 65 / 60 | 20s 12c | stamina 12, spellPower 15 |
| 18476 Mud Stained Boots | 3 | 57 / 55 | 65 / 60 | 37s 87c | strength 8, stamina 14 |
| 18477 Shaggy Leggings | 3 | 57 / 55 | 65 / 60 | 50s 69c | intellect 29, manaRegen 15 |
| 18478 Hyena Hide Jerkin | 3 | 57 / 55 | 65 / 60 | 50s 88c | agility 19, stamina 13 |
| 18479 Carrion Scorpid Helm | 3 | 57 / 55 | 65 / 60 | 45s 96c | intellect 14, stamina 17, spellPower 32 |
| 18480 Scarab Plate Helm | 3 | 57 / 55 | 65 / 60 | 53s 72c | intellect 14, stamina 13, hitRating 10, critRating 7, manaRegen 22, spellPower 18 |
| 18481 Skullcracking Mace | 3 | 57 / 55 | 65 / 60 | 54s 52c | agility 10, strength 22 |
| 18482 Ogre Toothpick Shooter | 3 | 57 / 55 | 65 / 60 | 54s 52c | agility 5, stamina 5 |
| 18483 Mana Channeling Wand | 3 | 57 / 56 | 65 / 60 | 3g 15s 33c | spirit 7, manaRegen 4, spellPower 9 |
| 18484 Cho'Rush's Blade | 3 | 57 / 56 | 65 / 60 | 4g 33s 13c | critRating 6, attackPower 19 |
| 18485 Observer's Shield | 3 | 57 / 56 | 65 / 60 | 2g 8s 65c | strength 7, stamina 7, defenseRating 9, blockRating 8, blockValue 18 |
| 18490 Insightful Hood | 3 | 57 / 56 | 65 / 60 | 1g 12s 60c | intellect 17, stamina 14, critRating 12, manaRegen 14, spellPower 22 |
| 18493 Bulky Iron Spaulders | 3 | 57 / 55 | 65 / 60 | 1g 56s 96c | stamina 11, defenseRating 7, blockRating 4, blockValue 10 |
| 18494 Denwatcher's Shoulders | 3 | 57 / 55 | 65 / 60 | 1g 35s 90c | intellect 6, spirit 9, stamina 6, hitRating 5, hasteRating 6, spellPower 10 |
| 18495 Redoubt Cloak | 3 | 57 / 58 | 65 / 60 | 37s 74c | stamina 11, defenseRating 8, blockRating 6, blockValue 9 |
| 18496 Heliotrope Cloak | 3 | 57 / 55 | 65 / 60 | 90s 89c | intellect 7, spirit 8, spellPower 10, spellPenetration 15 |
| 18497 Sublime Wristguards | 3 | 57 / 55 | 65 / 60 | 1g 21s 64c | spirit 6, hitRating 6, spellPower 11, spellPenetration 8 |
| 18498 Hedgecutter | 3 | 57 / 55 | 65 / 60 | 3g 5s 23c | strength 8, stamina 5, hasteRating 10 |
| 18499 Barrier Shield | 3 | 57 / 57 | 65 / 60 | 54s 52c | stamina 10, blockRating 8, hitRating 10, blockValue 22 |
| 18500 Tarnished Elven Ring | 3 | 57 / 56 | 65 / 60 | 54s 52c | agility 15, hitRating 9 |
| 18502 Monstrous Glaive | 3 | 57 / 57 | 65 / 60 | 4g 8s 66c | stamina 18, defenseRating 11, parryRating 16, expertiseRating 8 |
| 18503 Kromcrush's Chestplate | 3 | 57 / 57 | 65 / 60 | 2g 29s 68c | strength 9, stamina 16, defenseRating 9 |
| 18505 Mugger's Belt | 3 | 57 / 57 | 65 / 60 | 1g 65s 24c | stamina 13, dodgeRating 10, critRating 8, expertiseRating 7, attackPower 16 |
| 18507 Boots of the Full Moon | 3 | 57 / 57 | 65 / 60 | 99s 84c | intellect 7, spirit 6, stamina 4, hitRating 4, critRating 8, hasteRating 6, spellPower 9 |
| 18520 Barbarous Blade | 3 | 57 / 58 | 65 / 60 | 82s 24c | stamina 10, critRating 8, expertiseRating 9, attackPower 24 |
| 18521 Grimy Metal Boots | 3 | 57 / 58 | 65 / 60 | 54s 52c | stamina 18, dodgeRating 6 |
| 18522 Band of the Ogre King | 3 | 57 / 58 | 65 / 60 | 54s 52c | strength 11, stamina 10, armorPenetrationRating 6 |
| 18523 Brightly Glowing Stone | 3 | 57 / 58 | 65 / 60 | 54s 52c | stamina 10 |
| 18524 Leggings of Destruction | 3 | 57 / 58 | 65 / 60 | 54s 52c | agility 11, intellect 9, stamina 12, hitRating 5, critRating 10, spellPower 13 |
| 18525 Bracers of Prosperity | 3 | 57 / 58 | 65 / 60 | 33s 49c | intellect 5, spirit 6, critRating 7, spellPower 12 |
| 18526 Crown of the Ogre King | 3 | 57 / 58 | 65 / 60 | 40s 33c | intellect 11, stamina 10, critRating 10, hasteRating 10, spellPower 14 |
| 18527 Harmonious Gauntlets | 3 | 57 / 58 | 65 / 60 | 40s 48c | intellect 7, spirit 22, stamina 4, spellPower 10 |
| 18528 Cyclone Spaulders | 3 | 57 / 56 | 65 / 60 | 49s 41c | intellect 4, spirit 8, stamina 8, critRating 11, spellPower 13 |
| 18529 Elemental Plate Girdle | 3 | 57 / 56 | 65 / 60 | 46s 54c | strength 13, stamina 8 |
| 18530 Ogre Forged Hauberk | 3 | 57 / 57 | 65 / 60 | 54s 52c | agility 14, stamina 12, critRating 14, attackPower 16 |
| 18531 Unyielding Maul | 3 | 57 / 57 | 65 / 60 | 76s 37c | stamina 19, defenseRating 17 |
| 18532 Mindsurge Robe | 3 | 57 / 57 | 65 / 60 | 50s 42c | intellect 7, stamina 7, critRating 11, hasteRating 10, spellPower 11 |
| 18533 Gordok Bracers of Power | 3 | 57 / 58 | 65 / 60 | 45s 14c | strength 11, stamina 6, armorPenetrationRating 5 |
| 18534 Rod of the Ogre Magi | 3 | 57 / 58 | 65 / 60 | 80s 45c | intellect 12, spirit 22, stamina 12, critRating 19, spellPower 46 |
| 18537 Counterattack Lodestone | 3 | 57 / 58 | 65 / 60 | 66s 14c | parryRating 12, attackPower 14, armorPenetrationRating 4 |
| 18585 Band of Allegiance | 3 | 35 / 30 | 65 / 60 | 1g 23s 99c | strength 10, stamina 4 |
| 18586 Lonetree's Circle | 3 | 35 / 30 | 65 / 60 | 1g 23s 99c | intellect 8, spirit 5, stamina 8 |
| 18680 Ancient Bone Bow | 3 | 57 / 56 | 65 / 60 | 2g 28s 72c | attackPower 8, armorPenetrationRating 7 |
| 18681 Burial Shawl | 3 | 57 / 56 | 65 / 60 | 91s 84c | intellect 5, stamina 5, hasteRating 15, spellPower 9 |
| 18682 Ghoul Skin Leggings | 3 | 57 / 56 | 65 / 60 | 1g 53s 64c | agility 14, stamina 14, dodgeRating 8, hitRating 8, expertiseRating 4, attackPower 12 |
| 18683 Hammer of the Vesper | 3 | 57 / 56 | 65 / 60 | 3g 8s 42c | strength 8, stamina 7, expertiseRating 4 |
| 18684 Dimly Opalescent Ring | 3 | 57 / 56 | 65 / 60 | 1g 80s 71c | expertiseRating 2, attackPower 7, armorPenetrationRating 3 |
| 18686 Bone Golem Shoulders | 3 | 57 / 57 | 65 / 60 | 1g 42s 93c | agility 14, intellect 7, stamina 11, spellPower 13 |
| 18689 Phantasmal Cloak | 3 | 57 / 57 | 65 / 60 | 95s 92c | strength 14, stamina 8 |
| 18690 Wraithplate Leggings | 3 | 57 / 57 | 65 / 60 | 2g 24s 62c | stamina 15, defenseRating 7, parryRating 15 |
| 18691 Dark Advisor's Pendant | 3 | 57 / 56 | 65 / 60 | 1g 57s 0c | intellect 7, stamina 5, critRating 10, spellPower 11 |
| 18692 Death Knight Sabatons | 3 | 57 / 54 | 65 / 60 | 1g 56s 93c | strength 8, intellect 7, stamina 9, parryRating 4, expertiseRating 5, spellPower 10 |
| 18693 Shivery Handwraps | 3 | 57 / 57 | 65 / 60 | 1g 33s 16c | intellect 5, spirit 6, stamina 7, hitRating 4, critRating 6, hasteRating 4, spellPower 14 |
| 18694 Shadowy Mail Greaves | 3 | 57 / 57 | 65 / 60 | 1g 50s 99c | agility 9, stamina 11, hitRating 5, attackPower 22 |
| 18695 Spellbound Tome | 3 | 57 / 57 | 65 / 60 | 1g 72s 25c | intellect 14, stamina 5 |
| 18696 Intricately Runed Shield | 3 | 57 / 57 | 65 / 60 | 1g 94s 83c | stamina 8, dodgeRating 10, blockValue 23 |
| 18697 Coldstone Slippers | 3 | 57 / 50 | 65 / 60 | 1g 35s 85c | intellect 8, stamina 5, critRating 8, manaRegen 14, spellPower 19 |
| 18698 Tattered Leather Hood | 3 | 57 / 51 | 65 / 60 | 90s 34c | agility 18, stamina 13, hitRating 9, attackPower 18 |
| 18699 Icy Tomb Spaulders | 3 | 57 / 52 | 65 / 60 | 96s 13c | agility 11, stamina 11, spellPower 9 |
| 18700 Malefic Bracers | 3 | 57 / 53 | 65 / 60 | 1g 36s 38c | agility 6, stamina 13, defenseRating 5, expertiseRating 5 |
| 18701 Innervating Band | 3 | 57 / 54 | 65 / 60 | 1g 82s 5c | agility 10, stamina 8, critRating 8, expertiseRating 6 |
| 18702 Belt of the Ordained | 3 | 57 / 55 | 65 / 60 | 1g 6s 65c | intellect 10, stamina 5, critRating 6, hasteRating 6, spellPower 17 |
| 18716 Ash Covered Boots | 3 | 57 / 56 | 65 / 60 | 1g 12s 60c | agility 11, stamina 11, dodgeRating 8 |
| 18717 Hammer of the Grand Crusader | 3 | 57 / 58 | 65 / 60 | 3g 87s 13c | intellect 12, stamina 10, hasteRating 10, spellPower 28 |
| 18718 Grand Crusader's Helm | 3 | 57 / 58 | 65 / 60 | 1g 62s 91c | strength 9, intellect 8, stamina 15, defenseRating 10, blockRating 7, spellPower 12 |
| 18720 Shroud of the Nathrezim | 3 | 57 / 58 | 65 / 60 | 93s 98c | intellect 10, stamina 9, hitRating 10, critRating 10, spellPower 8 |
| 18721 Barrage Girdle | 3 | 57 / 56 | 65 / 60 | 91s 81c | intellect 5, spirit 6, stamina 5, hasteRating 13, spellPower 12 |
| 18722 Death Grips | 3 | 57 / 57 | 65 / 60 | 1g 9s 62c | strength 22, stamina 7 |
| 18723 Animated Chain Necklace | 3 | 57 / 57 | 65 / 60 | 2g 9s 77c | intellect 7, stamina 5, hasteRating 6, spellPower 13 |
| 18725 Peacemaker | 3 | 57 / 54 | 65 / 60 | 3g 74s 55c | hasteRating 11, attackPower 52 |
| 18726 Magistrate's Cuffs | 3 | 57 / 54 | 65 / 60 | 1g 50s 37c | intellect 8, manaRegen 14, spellPower 17, spellPenetration 5 |
| 18727 Crimson Felt Hat | 3 | 57 / 54 | 65 / 60 | 90s 55c | intellect 7, spirit 18, stamina 9, hasteRating 7, spellPower 17 |
| 18728 Anastari Heirloom | 3 | 57 / 55 | 65 / 60 | 1g 62s 33c | stamina 11, spellPower 20 |
| 18729 Screeching Bow | 3 | 57 / 55 | 65 / 60 | 2g 39s 39c | expertiseRating 6, attackPower 8 |
| 18730 Shadowy Laced Handwraps | 3 | 57 / 55 | 65 / 60 | 1g 28s 14c | intellect 5, stamina 7, manaRegen 15, spellPower 25 |
| 18734 Pale Moon Cloak | 3 | 57 / 57 | 65 / 60 | 1g 0s 20c | strength 10, stamina 10, hitRating 6 |
| 18735 Maleki's Footwraps | 3 | 57 / 57 | 65 / 60 | 1g 0s 54c | intellect 8, stamina 5, hitRating 8, critRating 12, spellPower 10 |
| 18736 Plaguehound Leggings | 3 | 57 / 57 | 65 / 60 | 1g 52s 17c | agility 18, stamina 5, hitRating 12, critRating 6, expertiseRating 4 |
| 18737 Bone Slicing Hatchet | 3 | 57 / 57 | 65 / 60 | 3g 5s 52c | agility 10, stamina 7, hitRating 5 |
| 18738 Carapace Spine Crossbow | 3 | 57 / 56 | 65 / 60 | 2g 26s 90c | critRating 6, attackPower 12 |
| 18739 Chitinous Plate Legguards | 3 | 57 / 56 | 65 / 60 | 2g 12s 56c | strength 13, intellect 10, stamina 11, critRating 5, expertiseRating 4, spellPower 13 |
| 18740 Thuzadin Sash | 3 | 57 / 56 | 65 / 60 | 1g 21s 93c | intellect 5, spirit 20, stamina 6, spellPower 13 |
| 18741 Morlune's Bracer | 3 | 57 / 56 | 65 / 60 | 1g 10s 65c | intellect 6, critRating 6, hasteRating 5, spellPower 8 |
| 18742 Stratholme Militia Shoulderguard | 3 | 57 / 55 | 65 / 60 | 1g 40s 65c | agility 12, intellect 8, stamina 10, hasteRating 7, attackPower 15 |
| 18743 Gracious Cape | 3 | 57 / 54 | 65 / 60 | 89s 22c | intellect 8, stamina 7, hitRating 9, spellPower 10 |
| 18744 Plaguebat Fur Gloves | 3 | 57 / 53 | 65 / 60 | 1g 42s 15c | agility 17, stamina 11, critRating 6, expertiseRating 6 |
| 18745 Sacred Cloth Leggings | 3 | 57 / 52 | 65 / 60 | 1g 7s 68c | intellect 10, stamina 7, critRating 11, hasteRating 9, spellPower 11 |
| 18754 Fel Hardened Bracers | 3 | 57 / 57 | 65 / 60 | 1g 17s 54c | stamina 10, defenseRating 5, blockValue 8 |
| 18755 Xorothian Firestick | 3 | 57 / 57 | 65 / 60 | 2g 51s 33c | hasteRating 5, attackPower 11 |
| 18756 Dreadguard's Protector | 3 | 57 / 57 | 65 / 60 | 1g 94s 75c | strength 13, stamina 10, defenseRating 9, blockRating 19 |
| 18757 Diabolic Mantle | 3 | 57 / 57 | 65 / 60 | 94s 19c | stamina 10, hitRating 12, critRating 13, hasteRating 9 |
| 18758 Specter's Blade | 3 | 57 / 57 | 65 / 60 | 3g 15s 10c | intellect 6, stamina 5, critRating 5, attackPower 8 |
| 18759 Malicious Axe | 3 | 57 / 57 | 65 / 60 | 3g 95s 36c | stamina 15, hasteRating 10, expertiseRating 5, attackPower 38 |
| 18760 Necromantic Band | 3 | 57 / 57 | 65 / 60 | 1g 54s 33c | strength 6, stamina 10, defenseRating 7, spellPower 10 |
| 18761 Oblivion's Touch | 3 | 57 / 57 | 65 / 60 | 2g 38s 99c | intellect 6, stamina 7, hasteRating 8 |
| 19121 Deep Woodlands Cloak | 3 | 51 / 44 | 65 / 60 | 54s 52c | intellect 9, stamina 6, spellPower 12 |
| 19159 Woven Ivy Necklace | 3 | 51 / 44 | 65 / 60 | 54s 52c | agility 9, strength 6, stamina 10 |
| 19507 Inquisitor's Shawl | 3 | 41 / 36 | 65 / 60 | 51s 4c | intellect 16, spellPower 17 |
| 19508 Branded Leather Bracers | 3 | 41 / 36 | 65 / 60 | 42s 70c | stamina 6, attackPower 20 |
| 19509 Dusty Mail Boots | 3 | 41 / 36 | 65 / 60 | 54s 52c | stamina 18 |
| 19970 Arcanite Fishing Pole | 3 | 20 / 15 | 65 / 60 | 54s 39c |  |
| 19982 Duskbat Drape | 3 | 52 / 50 | 65 / 60 | 54s 52c | agility 14, hitRating 10 |
| 19984 Ebon Mask | 3 | 52 / 50 | 65 / 60 | 54s 52c | stamina 11, critRating 14, attackPower 36 |
| 19990 Blessed Prayer Beads | 3 | 52 / 50 | 65 / 60 | 2g 50s 0c |  |
| 20006 Circle of Hope | 3 | 52 / 50 | 65 / 60 | 54s 52c | critRating 14 |
| 20035 Glacial Spike | 3 | 52 / 50 | 65 / 60 | 2g 55s 43c | intellect 14 |
| 20036 Fire Ruby | 3 | 52 / 50 | 65 / 60 | 54s 52c |  |
| 20037 Arcane Crystal Pendant | 3 | 52 / 50 | 65 / 60 | 54s 52c | intellect 6, spellPower 17 |
| 20082 Woestave | 3 | 52 / 50 | 65 / 60 | 2g 1s 91c | stamina 3, spellPower 9 |
| 20130 Diamond Flask | 3 | 52 / 50 | 65 / 60 | 54s 52c |  |
| 20255 Whisperwalk Boots | 3 | 52 / 50 | 65 / 60 | 54s 52c | agility 18, stamina 4 |
| 20369 Azurite Fists | 3 | 52 / 50 | 65 / 60 | 54s 52c | agility 6, intellect 7, spirit 6, stamina 7, critRating 14 |
| 20503 Enamored Water Spirit | 3 | 52 / 50 | 65 / 60 | 54s 52c |  |
| 20504 Lightforged Blade | 3 | 52 / 50 | 65 / 60 | 3g 15s 61c | strength 9, stamina 13, spellPower 19 |
| 20505 Chivalrous Signet | 3 | 52 / 50 | 65 / 60 | 54s 52c | strength 5, intellect 7, stamina 7, spellPower 8 |
| 20512 Sanctified Orb | 3 | 52 / 50 | 65 / 60 | 54s 52c |  |
| 20517 Razorsteel Shoulders | 3 | 52 / 50 | 65 / 60 | 54s 52c | agility 10, strength 10, stamina 9, hitRating 10 |
| 20521 Fury Visor | 3 | 52 / 50 | 65 / 60 | 54s 52c | strength 18, hitRating 10, critRating 14 |
| 20530 Robes of Servitude | 3 | 52 / 50 | 65 / 60 | 54s 52c | intellect 11, stamina 15, spellPower 19 |
| 20534 Abyss Shard | 3 | 52 / 50 | 65 / 60 | 54s 52c | stamina 15 |
| 20536 Soul Harvester | 3 | 52 / 50 | 65 / 60 | 3g 38s 93c | stamina 16, hitRating 8, spellPower 34 |
| 20556 Wildstaff | 3 | 52 / 50 | 65 / 60 | 3g 38s 90c | strength 10, intellect 9, stamina 10, hitRating 10, critRating 14 |
| 22204 Wristguards of Renown | 3 | 57 / 55 | 65 / 60 | 1g 55s 4c | agility 7, stamina 11, dodgeRating 6, spellPower 8 |
| 22205 Black Steel Bindings | 3 | 57 / 52 | 65 / 60 | 93s 74c | agility 6, strength 12, stamina 8 |
| 22207 Sash of the Grand Hunt | 3 | 57 / 55 | 65 / 60 | 94s 5c | agility 12, intellect 7, stamina 11, critRating 8, hasteRating 8 |
| 22208 Lavastone Hammer | 3 | 57 / 53 | 65 / 60 | 4g 75s 66c | strength 13, stamina 11, armorPenetrationRating 12 |
| 22212 Golem Fitted Pauldrons | 3 | 57 / 51 | 65 / 60 | 1g 16s 48c | agility 13, stamina 10, hitRating 8, critRating 10, hasteRating 6 |
| 22223 Foreman's Head Protector | 3 | 57 / 50 | 65 / 60 | 1g 23s 27c | strength 10, stamina 18, defenseRating 8, dodgeRating 6, expertiseRating 4 |
| 22225 Dragonskin Cowl | 3 | 57 / 55 | 65 / 60 | 93s 36c | intellect 12, stamina 8, critRating 5, spellPower 15 |
| 22231 Kayser's Boots of Precision | 3 | 57 / 56 | 65 / 60 | 99s 25c | intellect 8, stamina 6, hitRating 22, spellPower 8 |
| 22232 Marksman's Girdle | 3 | 57 / 56 | 65 / 60 | 90s 13c | agility 16, intellect 6, stamina 10, hitRating 11, hasteRating 6 |
| 22234 Mantle of Lost Hope | 3 | 57 / 48 | 65 / 60 | 1g 21s 42c | intellect 5, stamina 4, spellPower 28 |
| 22240 Greaves of Withering Despair | 3 | 57 / 48 | 65 / 60 | 93s 58c | intellect 5, spirit 12, stamina 5, hitRating 6, spellPower 14 |
| 22241 Dark Warder's Pauldrons | 3 | 57 / 52 | 65 / 60 | 98s 37c | agility 9, stamina 12, dodgeRating 8 |
| 22242 Verek's Leash | 3 | 57 / 51 | 65 / 60 | 1g 49s 4c | stamina 10, hitRating 5, attackPower 26, armorPenetrationRating 9 |
| 22245 Soot Encrusted Footwear | 3 | 57 / 51 | 65 / 60 | 1g 54s 69c | intellect 5, spirit 6, stamina 5, critRating 8, hasteRating 6, spellPower 11 |
| 22247 Faith Healer's Boots | 3 | 57 / 58 | 65 / 60 | 1g 0s 55c | intellect 7, stamina 5, critRating 8, hasteRating 7, spellPower 11 |
| 22253 Tome of the Lost | 3 | 57 / 58 | 65 / 60 | 1g 72s 25c | intellect 5, stamina 5 |
| 22254 Wand of Eternal Light | 3 | 57 / 52 | 65 / 60 | 2g 55s 46c | critRating 7, manaRegen 5, spellPower 7 |
| 22255 Magma Forged Band | 3 | 57 / 52 | 65 / 60 | 1g 64s 1c | stamina 10, defenseRating 7, blockRating 5, blockValue 9 |
| 22256 Mana Shaping Handwraps | 3 | 57 / 52 | 65 / 60 | 1g 2s 96c | intellect 15, stamina 5, manaRegen 14, spellPower 19 |
| 22257 Bloodclot Band | 3 | 57 / 52 | 65 / 60 | 1g 80s 64c | stamina 11, defenseRating 10, hitRating 6, spellPower 10 |
| 22266 Flarethorn | 3 | 57 / 52 | 65 / 60 | 3g 65s 66c | critRating 18, spellPower 29 |
| 22267 Spellweaver's Turban | 3 | 57 / 60 | 65 / 60 | 1g 0s 53c | intellect 7, critRating 17, spellPower 23 |
| 22268 Draconic Infused Emblem | 3 | 57 / 58 | 65 / 60 | 3g 31s 45c | spirit 7, spellPower 10 |
| 22269 Shadow Prowler's Cloak | 3 | 57 / 58 | 65 / 60 | 1g 1s 25c | agility 13, stamina 8, spellPower 8 |
| 22270 Entrenching Boots | 3 | 57 / 50 | 65 / 60 | 1g 29s 72c | strength 9, stamina 9, expertiseRating 5, armorPenetrationRating 9 |
| 22271 Leggings of Frenzied Magic | 3 | 57 / 52 | 65 / 60 | 1g 39s 56c | intellect 9, stamina 9, hasteRating 18, spellPower 13 |
| 22272 Forest's Embrace | 3 | 52 / 50 | 65 / 60 | 54s 52c | intellect 9, spirit 7, spellPower 31 |
| 22274 Grizzled Pelt | 3 | 52 / 50 | 65 / 60 | 54s 52c | agility 16, strength 17, stamina 11 |
| 22275 Firemoss Boots | 3 | 57 / 52 | 65 / 60 | 96s 15c | intellect 11, stamina 5, hasteRating 11, spellPower 13 |
| 22302 Ironweave Cowl | 3 | 57 / 58 | 65 / 60 | 98s 72c | intellect 17, stamina 16, hitRating 5, manaRegen 20, spellPower 16 |
| 22303 Ironweave Pants | 3 | 57 / 57 | 65 / 60 | 1g 30s 34c | intellect 17, stamina 13, hitRating 7, manaRegen 14, spellPower 15 |
| 22304 Ironweave Gloves | 3 | 57 / 56 | 65 / 60 | 1g 29s 3c | intellect 18, stamina 10, hitRating 7, spellPower 12 |
| 22306 Ironweave Belt | 3 | 57 / 56 | 65 / 60 | 1g 29s 95c | intellect 14, stamina 11, hitRating 5, manaRegen 15, spellPower 13 |
| 22311 Ironweave Boots | 3 | 57 / 56 | 65 / 60 | 92s 24c | intellect 12, stamina 11, hitRating 13, manaRegen 15, spellPower 9 |
| 22313 Ironweave Bracers | 3 | 57 / 56 | 65 / 60 | 1g 23s 91c | intellect 9, stamina 8, hitRating 4, spellPower 10 |
| 22314 Huntsman's Harpoon | 3 | 57 / 56 | 65 / 60 | 3g 88s 68c | agility 14, stamina 7, attackPower 28 |
| 22315 Hammer of Revitalization | 3 | 57 / 56 | 65 / 60 | 7g 12s 11c | hitRating 7, hasteRating 9, spellPower 28 |
| 22317 Lefty's Brass Knuckle | 3 | 57 / 56 | 65 / 60 | 3g 14s 41c | stamina 4, critRating 6, attackPower 15 |
| 22318 Malgen's Long Bow | 3 | 57 / 56 | 65 / 60 | 2g 36s 68c | agility 8, stamina 7, hitRating 5 |
| 22319 Tome of Divine Right | 3 | 57 / 56 | 65 / 60 | 1g 93s 32c | intellect 8, stamina 8, critRating 6, manaRegen 9 |
| 22321 Heart of Wyrmthalak | 3 | 57 / 56 | 65 / 60 | 1g 5s 40c | critRating 8, hasteRating 8 |
| 22322 The Jaw Breaker | 3 | 57 / 56 | 65 / 60 | 3g 20s 21c | critRating 15 |
| 22325 Belt of the Trickster | 3 | 57 / 56 | 65 / 60 | 1g 50s 24c | agility 12, stamina 8, hitRating 5, expertiseRating 6, attackPower 12 |
| 22326 Amalgam's Band | 3 | 57 / 58 | 65 / 60 | 1g 52s 83c | stamina 7, hitRating 9, spellPower 12, spellPenetration 11 |
| 22327 Amulet of the Redeemed | 3 | 57 / 58 | 65 / 60 | 50s 70c | intellect 7, spirit 8, hasteRating 8, manaRegen 10, spellPower 8 |
| 22328 Legplates of Vigilance | 3 | 57 / 58 | 65 / 60 | 2g 18s 63c | stamina 13, defenseRating 12, blockValue 14 |
| 22329 Scepter of Interminable Focus | 3 | 57 / 58 | 65 / 60 | 1g 72s 25c | hitRating 5, critRating 8 |
| 22330 Shroud of Arcane Mastery | 3 | 57 / 56 | 65 / 60 | 91s 88c | stamina 5, hitRating 7, spellPower 12, spellPenetration 10 |
| 22331 Band of the Steadfast Hero | 3 | 57 / 57 | 65 / 60 | 1g 81s 27c | strength 7, stamina 10, defenseRating 7, parryRating 6 |
| 22332 Blade of Necromancy | 3 | 57 / 57 | 65 / 60 | 3g 12s 83c | stamina 7, critRating 3, spellPower 13 |
| 22333 Hammer of Divine Might | 3 | 57 / 57 | 65 / 60 | 3g 92s 52c | strength 13, intellect 8, stamina 15, spellPower 14 |
| 22334 Band of Mending | 3 | 57 / 57 | 65 / 60 | 1g 37s 83c | intellect 10, stamina 7, hitRating 5, spellPower 14 |
| 22335 Lord Valthalak's Staff of Command | 3 | 57 / 58 | 65 / 60 | 4g 0s 81c | intellect 12, spirit 12, hitRating 12, hasteRating 14, spellPower 50 |
| 22336 Draconian Aegis of the Legion | 3 | 57 / 58 | 65 / 60 | 2g 5s 98c | stamina 11, defenseRating 10, spellPower 14, blockValue 16 |
| 22337 Shroud of Domination | 3 | 57 / 58 | 65 / 60 | 96s 91c | strength 10, stamina 6, critRating 7 |
| 22339 Rune Band of Wizardry | 3 | 57 / 58 | 65 / 60 | 1g 52s 83c | intellect 10, stamina 5, hitRating 7, spellPower 13 |
| 22340 Pendant of Celerity | 3 | 57 / 58 | 65 / 60 | 5g 26s 64c | agility 14, stamina 9, hitRating 8 |
| 22342 Leggings of Torment | 3 | 57 / 58 | 65 / 60 | 1g 35s 4c | intellect 11, stamina 10, hitRating 8, hasteRating 10, spellPower 14 |
| 22343 Handguards of Savagery | 3 | 57 / 58 | 65 / 60 | 1g 1s 63c | agility 8, stamina 7, attackPower 35 |
| 22345 Totem of Rebirth | 3 | 57 / 57 | 65 / 60 | 91s 38c |  |
| 22394 Staff of Metanoia | 3 | 57 / 57 | 65 / 60 | 4g 4s 42c | intellect 12, spirit 16, stamina 15, hitRating 12, critRating 18, spellPower 41 |
| 22395 Totem of Rage | 3 | 57 / 52 | 65 / 60 | 1g 62s 17c | critRating 8 |
| 22397 Idol of Ferocity | 3 | 57 / 52 | 65 / 60 | 1g 63s 35c | agility 11 |
| 22398 Idol of Rejuvenation | 3 | 57 / 57 | 65 / 60 | 98s 47c | spirit 7 |
| 22400 Libram of Truth | 3 | 57 / 52 | 65 / 60 | 1g 65s 10c | stamina 9, defenseRating 5 |
| 22401 Libram of Hope | 3 | 57 / 57 | 65 / 60 | 99s 53c | stamina 6, blockRating 9 |
| 22403 Diana's Pearl Necklace | 3 | 57 / 56 | 65 / 60 | 2g 9s 77c | intellect 10, stamina 5, hitRating 7, spellPower 12 |
| 22404 Willey's Back Scratcher | 3 | 57 / 56 | 65 / 60 | 3g 30s 71c | stamina 8, attackPower 18 |
| 22405 Mantle of the Scarlet Crusade | 3 | 57 / 56 | 65 / 60 | 90s 10c | intellect 12, stamina 13, critRating 11, spellPower 12 |
| 22406 Redemption | 3 | 57 / 56 | 65 / 60 | 3g 87s 30c | intellect 9, spirit 12, stamina 15, critRating 16, hasteRating 14, spellPower 44 |
| 22407 Helm of the New Moon | 3 | 57 / 56 | 65 / 60 | 1g 16s 62c | intellect 9, spirit 11, stamina 8, manaRegen 21, spellPower 29 |
| 22408 Ritssyn's Wand of Bad Mojo | 3 | 57 / 58 | 65 / 60 | 2g 40s 56c | spirit 6, hitRating 5, spellPower 6 |
| 22409 Tunic of the Crescent Moon | 3 | 57 / 58 | 65 / 60 | 1g 60s 97c | intellect 9, spirit 8, stamina 7, hitRating 8, critRating 9, spellPower 15 |
| 22410 Gauntlets of Deftness | 3 | 57 / 58 | 65 / 60 | 96s 93c | agility 23, stamina 7, hitRating 6 |
| 22411 Helm of the Executioner | 3 | 57 / 58 | 65 / 60 | 1g 69s 94c | strength 14, stamina 12, hitRating 18 |
| 22412 Thuzadin Mantle | 3 | 57 / 58 | 65 / 60 | 97s 65c | intellect 18, stamina 6, spellPower 19 |
| 22433 Don Mauricio's Band of Domination | 3 | 57 / 58 | 65 / 60 | 1g 52s 83c | stamina 5, critRating 8, hasteRating 5, spellPower 11 |
| 22458 Moonshadow Stave | 3 | 52 / 50 | 65 / 60 | 3g 15s 77c | critRating 14, manaRegen 14, spellPower 42 |
| 22472 Boots of Ferocity | 3 | 57 / 56 | 65 / 60 | 1g 21s 88c | stamina 10, critRating 8, expertiseRating 9, attackPower 20 |
| 23168 Scorn's Focal Dagger | 3 | 35 / 30 | 65 / 60 | 66s 64c | spellPower 27 |
| 23169 Scorn's Icy Choker | 3 | 35 / 30 | 65 / 60 | 69s 65c | intellect 7, stamina 6, spellPower 8 |
| 23170 The Frozen Clutch | 3 | 35 / 30 | 65 / 60 | 54s 52c | stamina 10, attackPower 20 |
| 23171 The Axe of Severing | 3 | 25 / 20 | 65 / 60 | 1g 5s 34c | strength 22 |
| 23173 Abomination Skin Leggings | 3 | 25 / 20 | 65 / 60 | 33s 95c | intellect 12, stamina 11, spellPower 14 |
| 23177 Lady Falther'ess' Finger | 3 | 41 / 36 | 65 / 60 | 2g 63s 42c | spellPower 10 |
| 23178 Mantle of Lady Falther'ess | 3 | 41 / 36 | 65 / 60 | 1g 5s 76c | intellect 12, spellPower 12 |
| 23198 Idol of Brutality | 3 | 57 / 60 | 65 / 60 | 54s 52c |  |
| 23200 Totem of Sustaining | 3 | 57 / 60 | 65 / 60 | 1g 32s 23c | critRating 5 |
| 23201 Libram of Divinity | 3 | 57 / 60 | 65 / 60 | 1g 32s 71c | hasteRating 5 |
| 24222 The Shadowfoot Stabber | 3 | 57 / 52 | 65 / 60 | 3g 68s 42c | stamina 8, attackPower 18 |
| 25876 Gleaming Throwing Axe | 3 | 53 / 48 | 65 / 60 | 4s 0c | stamina 5, critRating 5, attackPower 10 |
| 28972 Flightblade Throwing Axe | 3 | 57 / 55 | 65 / 60 | 47s 0c | stamina 5, attackPower 8, armorPenetrationRating 5 |
| 30696 Scourgebane | 3 | 52 / 50 | 65 / 60 | 54s 52c | stamina 15 |
| 32912 Yellow Brewfest Stein | 3 | 5 / 1 | 65 / 60 | 0c |  |
| 33016 Blue Brewfest Stein | 3 | 5 / 1 | 65 / 60 | 0c |  |
| 34416 Gloves of the Dune | 3 | 46 / 40 | 65 / 60 | 54s 52c | intellect 11, stamina 10, spellPower 12 |
| 34417 Marauder's Handwraps | 3 | 46 / 40 | 65 / 60 | 54s 52c | agility 10, stamina 11, attackPower 20 |
| 34418 Scrying Wand | 3 | 50 / 45 | 65 / 60 | 1g 67s 17c | spellPower 11 |
| 34419 Thorium Flight Blade | 3 | 50 / 45 | 65 / 60 | 1g 72s 76c | critRating 6, attackPower 12 |
| 34421 Cave Crawler's Mail Treads | 3 | 50 / 45 | 65 / 60 | 54s 52c | agility 11, intellect 7, stamina 8, attackPower 22 |
| 34422 Tempered Thorium Boots | 3 | 50 / 45 | 65 / 60 | 54s 52c | strength 12, stamina 11, critRating 10 |
| 37892 Green Brewfest Stein | 3 | 5 / 1 | 65 / 60 | 0c |  |
| 68194 Oggleflint's Inspirer | 3 | 18 / 13 | 65 / 60 | 30s 97c | strength 7, critRating 7 |
| 203224 Renouncer's Cowl | 3 | 58 / 60 | 65 / 60 | 8g 10s 5c | agility 18, stamina 10, hitRating 10, attackPower 20 |
| 211728 Armbands of Change | 3 | 58 / 60 | 65 / 60 | 4g 51s 74c | intellect 6, spirit 9, stamina 5, spellPower 13 |
| 212654 Signet of Transformation | 3 | 58 / 60 | 65 / 60 | 54s 52c | agility 8, stamina 7, attackPower 12, spellPower 10 |
| 212713 Grace of the Herald | 3 | 61 / 60 | 65 / 60 | 54s 52c | armorPenetrationRating 12 |
| 212826 Corla's Baton | 3 | 61 / 60 | 65 / 60 | 2g 74s 10c | intellect 5, stamina 5, hitRating 3, spellPower 8 |
| 213383 Bracers of Cooled Anger | 3 | 58 / 60 | 65 / 60 | 54s 52c | strength 8, stamina 7, hitRating 4, critRating 7 |
| 215448 Heat Wave Leggings | 3 | 58 / 60 | 65 / 60 | 2g 20s 92c | intellect 12, stamina 11, critRating 18, spellPower 15 |
| 217674 Burned Gatherings | 3 | 58 / 60 | 65 / 60 | 54s 52c | stamina 8, hitRating 5, expertiseRating 4, attackPower 19 |
| 217846 Tattered Tunic | 3 | 60 / 55 | 65 / 60 | 3g 12s 18c | intellect 20, stamina 13, hasteSpellRating 1, spellPower 18 |
| 217847 Shroud of Infernal Shadows | 3 | 60 / 55 | 65 / 60 | 1g 58s 51c | agility 7, stamina 7, critRating 7, attackPower 10 |
| 217848 Felthread Warbelt | 3 | 60 / 55 | 65 / 60 | 1g 98s 14c | agility 8, stamina 8, hasteRating 8, attackPower 13 |
| 217849 Kris of Corrupted Flame | 3 | 60 / 55 | 65 / 60 | 2g 52s 98c | intellect 12, hasteRating 7, spellPower 28 |
| 217850 Fel Infused Rifle | 3 | 60 / 55 | 65 / 60 | 2g 67s 49c | agility 4, critRating 5, attackPower 7 |
| 218255 Quicksilver Amulet | 3 | 58 / 60 | 65 / 60 | 54s 52c | spirit 8, stamina 6, critRating 8, spellPower 11 |
| 218298 Steelbender's Masterpiece | 3 | 61 / 60 | 65 / 60 | 3g 72s 28c | agility 9, stamina 5, hasteRating 14 |
| 219576 Beauty's Chew Toy | 3 | 58 / 60 | 65 / 60 | 1g 86s 82c | agility 13, stamina 10, hitRating 8, attackPower 26 |
| 222146 Beauty's Plate | 3 | 58 / 60 | 65 / 60 | 2g 62s 49c | strength 8, stamina 15, parryRating 13 |
| 222844 Beauty's Silken Ribbon | 3 | 58 / 60 | 65 / 60 | 54s 52c | intellect 9, stamina 8, hasteRating 12, spellPower 13 |
| 223076 Kibble | 3 | 58 / 60 | 65 / 60 | 54s 52c | spirit 6, critRating 6, hasteRating 6, spellPower 9 |
| 223128 Beauty's Favorite Bone | 3 | 61 / 60 | 65 / 60 | 54s 52c | intellect 5, stamina 6, critRating 6, hasteRating 5 |
| 231828 Inquisition Robes | 3 | 58 / 60 | 65 / 60 | 54s 52c | intellect 12, stamina 12, critRating 6, spellPower 28 |
| 231871 Manacles of Pain | 3 | 58 / 60 | 65 / 60 | 54s 52c | stamina 5, critRating 6, hasteRating 6, spellPower 11 |
| 232061 Skullcracker Ring | 3 | 58 / 60 | 65 / 60 | 54s 52c | stamina 7, attackPower 21, armorPenetrationRating 9 |
| 232104 Torturer's Mercy | 3 | 61 / 60 | 65 / 60 | 3g 72s 42c | intellect 7, stamina 8, critRating 12, spellPower 31 |
| 232147 Shield of the Iron Maiden | 3 | 61 / 60 | 65 / 60 | 2g 39s 23c | strength 8, stamina 9, defenseRating 7, dodgeRating 8 |
| 240379 Raz's Pauldrons | 3 | 58 / 60 | 65 / 60 | 1g 96s 57c | strength 10, stamina 8, critRating 12, armorPenetrationRating 5 |
| 241500 Twitching Shadows | 3 | 58 / 60 | 65 / 60 | 54s 52c | agility 8, stamina 8, critRating 6, attackPower 11 |
| 241543 Carrier Wave Pendant | 3 | 58 / 60 | 65 / 60 | 54s 52c | strength 8, stamina 12, defenseRating 6, parryRating 11 |
| 241661 Amber Messenger | 3 | 61 / 60 | 65 / 60 | 2g 84s 43c | critRating 6, attackPower 13 |
| 241704 Clutches of Dying Light | 3 | 58 / 60 | 65 / 60 | 54s 52c | intellect 9, stamina 9, hasteRating 13, spellPower 12 |
| 241747 Willowy Crown | 3 | 58 / 60 | 65 / 60 | 54s 52c | intellect 15, stamina 15, hitRating 10, critRating 15, spellPower 12 |
| 241790 Kyrstel Mantle | 3 | 58 / 60 | 65 / 60 | 54s 52c | intellect 10, spirit 11, stamina 8, hasteRating 6, spellPower 13 |
| 241833 Witching Hourglass | 3 | 61 / 60 | 65 / 60 | 54s 52c | critRating 16 |
| 241876 Crepuscular Shield | 3 | 61 / 60 | 65 / 60 | 2g 47s 92c | intellect 8, stamina 7, critRating 8, spellPower 18 |
| 254009 Cloak of the Living Machine | 3 | 30 / 25 | 65 / 60 | 39s 8c | stamina 8, critRating 8 |
| 254010 Wind-Blessed Cloak | 3 | 30 / 25 | 65 / 60 | 39s 8c | stamina 8, critRating 8 |
| 269456 Fist of the Damned | 3 | 54 / 49 | 65 / 60 | 2g 21s 64c | strength 9 |
| 275438 Idol of the Tamed Mauler | 3 | 57 / 55 | 65 / 60 | 1g 60s 42c | stamina 7, defenseRating 5, dodgeRating 4 |
| 278282 Trickster's Dagger | 3 | 30 / 20 | 65 / 60 | 1g 35s 48c | agility 3, stamina 4, critRating 4, expertiseRating 5, attackPower 5 |
| 355144 Staff of Dun Algaz | 3 | 29 / 24 | 65 / 60 | 0c | intellect 16, hitRating 13, spellPower 36 |
| 355146 Dragonbreaking Knife | 3 | 29 / 24 | 65 / 60 | 0c | agility 10, critRating 10 |
| 355147 Drakepiercer | 3 | 29 / 24 | 65 / 60 | 0c | stamina 13, hitRating 16, attackPower 20 |
| 355148 Dragonflame Orb | 3 | 29 / 24 | 65 / 60 | 0c | intellect 6, spellPower 6, spellPenetration 6 |
| 355149 Prized Kite Shield | 3 | 29 / 24 | 65 / 60 | 0c | stamina 9, blockRating 12 |
| 355155 Rul'han's Necklace | 3 | 37 / 32 | 65 / 60 | 0c | intellect 9, spirit 9, stamina 7 |
| 355159 Reclaimed Syndicate Gloves | 3 | 37 / 32 | 65 / 60 | 0c | agility 9, hitRating 9, critRating 9 |
| 355160 Trollhunting Bracers | 3 | 37 / 32 | 65 / 60 | 0c | agility 8, attackPower 11 |
| 355161 Caretaker's Spaulders | 3 | 37 / 32 | 65 / 60 | 0c | intellect 20, spellPower 18 |
| 355162 Defender's Helmet | 3 | 37 / 32 | 65 / 60 | 0c | strength 11, stamina 11, hitRating 13 |
| 355163 Caretaker's Hand | 3 | 38 / 33 | 65 / 60 | 0c | strength 12, stamina 12, critRating 15 |
| 355164 Trollcarving Axe | 3 | 38 / 33 | 65 / 60 | 0c | agility 7, stamina 7, hitRating 7 |
| 355165 Star of the Mad Queen | 3 | 38 / 33 | 65 / 60 | 0c | intellect 5, stamina 5, spellPower 5 |
| 355166 Arathi Claymore | 3 | 38 / 33 | 65 / 60 | 0c | agility 15, stamina 12, attackPower 20 |
| 355167 Replica of Trol'kalar | 3 | 38 / 33 | 65 / 60 | 0c | strength 7, stamina 7, hitRating 7 |
| 355168 Bridgekeeper | 3 | 38 / 33 | 65 / 60 | 0c | agility 5, attackPower 8 |
| 406004 Calibrated Puncher | 3 | 40 / 34 | 65 / 60 | 61s 42c | stamina 9 |
| 406011 Torque Shot | 3 | 35 / 30 | 65 / 60 | 94s 30c | agility 3, strength 3, intellect 3, spirit 3, stamina 3, spellPower 6 |
| 406012 T.H.U.N.D.R | 3 | 33 / 28 | 65 / 60 | 1g 11s 47c |  |
| 406013 Trollbane's Hammerlock | 3 | 49 / 44 | 65 / 60 | 54s 52c | intellect 10, critRating 5, spellPower 12 |
| 406016 Blackrock Mortar | 3 | 60 / 55 | 65 / 60 | 54s 52c | critRating 15, spellPower 7 |
| 500664 Grim's Tankard | 3 | 20 / 15 | 65 / 60 | 16s 98c | spirit 6, stamina 6, manaRegen 10 |
| 500809 Grunir's Mug | 3 | 20 / 15 | 65 / 60 | 21s 18c | intellect 11, stamina 8, hasteSpellRating 1, spellPower 7 |
| 500810 Durnar's Stein | 3 | 20 / 15 | 65 / 60 | 23s 83c | strength 6, stamina 6, attackPower 8 |
| 500811 Morin's Jug | 3 | 20 / 15 | 65 / 60 | 21s 0c | agility 6, stamina 6, attackPower 9 |
| 500817 Scholar's Ring of Enlightenment | 3 | 20 / 15 | 65 / 60 | 0c | health 1, agility 12, attackPower 12 |
| 559182 Cloak of the Seven Virtues | 3 | 3 / 3 | 65 / 60 | 7s 67c | stamina 14 |
| 559183 Cloak of the Apostate | 3 | 7 / 3 | 65 / 60 | 7s 67c | stamina 14 |
| 559300 Withered Faith Cowl | 3 | 17 / 10 | 65 / 60 | 68s 80c | intellect 13, stamina 19, hitRating 12 |
| 559301 Mantle of Caged Light | 3 | 17 / 10 | 65 / 60 | 1g 64s 96c | spirit 15, spellPower 18 |
| 559302 Hollow Glow Robe | 3 | 17 / 10 | 65 / 60 | 2g 24s 93c | intellect 5, spirit 14, stamina 10, spellPower 15 |
| 559305 Ancient Sandals | 3 | 17 / 10 | 65 / 60 | 1g 0s 83c | intellect 8, spirit 12, spellPower 14 |
| 559306 Faithful Servant's Wristwraps | 3 | 17 / 10 | 65 / 60 | 54s 52c | intellect 16, stamina 5, spellPower 5 |
| 559308 Hood of Remorse | 3 | 17 / 10 | 65 / 60 | 91s 49c | agility 12, stamina 19, hitRating 12 |
| 559309 Shoulders of the Mad Gleam | 3 | 17 / 10 | 65 / 60 | 1g 74s 78c | intellect 7, stamina 4, spellPower 24 |
| 559310 Broken Thought Jerkin | 3 | 17 / 10 | 65 / 60 | 1g 65s 52c | intellect 8, stamina 10, spellPower 24 |
| 559311 Dark Veil Girdle | 3 | 17 / 10 | 65 / 60 | 54s 52c | agility 18 |
| 559312 Voodoo Edge Britches | 3 | 17 / 10 | 65 / 60 | 2g 59s 37c | agility 18, stamina 17 |
| 559313 Boots of the Rotting Throne | 3 | 17 / 10 | 65 / 60 | 1g 9s 81c | agility 17, hitRating 3, attackPower 12 |
| 559314 Bindings of the Broken Promise | 3 | 17 / 10 | 65 / 60 | 54s 52c | agility 6, stamina 14, resilienceRating 4 |
| 559315 Gloves of the Nocturnal Breath | 3 | 17 / 10 | 65 / 60 | 54s 52c | agility 10, stamina 11, attackPower 20 |
| 559316 Helm of Eternal Penance | 3 | 17 / 10 | 65 / 60 | 1g 31s 79c | intellect 16, stamina 10, critRating 15 |
| 559317 Spaulders of the Whispering Flame | 3 | 17 / 10 | 65 / 60 | 2g 14s 68c | intellect 2, stamina 9, attackPower 28 |
| 559318 Vest of the Broken Horizon | 3 | 17 / 10 | 65 / 60 | 1g 85s 71c | intellect 16, spirit 13, stamina 13 |
| 559319 Slumbering Voice Belt | 3 | 17 / 10 | 65 / 60 | 54s 52c | stamina 6, attackPower 24 |
| 559320 Legguards of Spiritual Hunger | 3 | 17 / 10 | 65 / 60 | 1g 8s 71c | agility 20, intellect 9, hitRating 9 |
| 559321 Greaves of the Funeral Judgement | 3 | 17 / 10 | 65 / 60 | 1g 61s 93c | agility 18, stamina 3, hitRating 7 |
| 559322 Bracers of Reincarnation | 3 | 17 / 10 | 65 / 60 | 54s 52c | intellect 6, stamina 14, resilienceRating 4 |
| 559323 Gauntlets of the Avid Spawn | 3 | 17 / 10 | 65 / 60 | 76s 9c | intellect 4, stamina 12, attackPower 26 |
| 559324 Helm of Divine Silence | 3 | 17 / 10 | 65 / 60 | 1g 17s 91c | strength 12, stamina 19, parryRating 12 |
| 559325 Hollow Ore Pauldrons | 3 | 17 / 10 | 65 / 60 | 93s 81c | strength 12, stamina 12, critRating 8 |
| 559326 Breastplate of the Broken Echo | 3 | 17 / 10 | 65 / 60 | 89s 61c | agility 4, strength 19, stamina 9 |
| 559327 Belt of the Earthly Echo | 3 | 17 / 10 | 65 / 60 | 93s 60c | strength 14, stamina 7 |
| 559328 Consumed Spirit Legplates | 3 | 17 / 10 | 65 / 60 | 87s 77c | strength 22, defenseRating 9 |
| 559329 Sabatons of the Lost Dominion | 3 | 17 / 10 | 65 / 60 | 54s 52c | strength 12, stamina 11, critRating 10 |
| 559330 Vambraces of Innate Hunger | 3 | 17 / 10 | 65 / 60 | 54s 52c | strength 6, stamina 14, resilienceRating 4 |
| 559331 Devourer's Gauntlets | 3 | 17 / 10 | 65 / 60 | 1g 78s 72c | agility 10, strength 10, stamina 10 |
| 559332 Signet of Burning Shadows | 3 | 17 / 10 | 65 / 60 | 1g 91s 11c |  |
| 559333 Band of the Three Voices | 3 | 17 / 10 | 65 / 60 | 1g 58s 13c | intellect 24, spirit 8, stamina -16 |
| 559334 Ring of Tribal Whispers | 3 | 17 / 10 | 65 / 60 | 54s 52c | strength 13, stamina 5 |
| 559335 Loop of the Ancient Pact | 3 | 17 / 10 | 65 / 60 | 70s 65c |  |
| 559336 Seal of Silent Temptation | 3 | 17 / 10 | 65 / 60 | 59s 33c | intellect 6, stamina 10, hasteRating 7 |
| 559337 Amulet of the Inner Dusk | 3 | 17 / 10 | 65 / 60 | 54s 52c | stamina 9, attackPower 20 |
| 559338 Gorget of the Broken Veil | 3 | 17 / 10 | 65 / 60 | 54s 52c | intellect 1, spirit 10, stamina 10 |
| 559339 Pendant of Shattered Prayers | 3 | 17 / 10 | 65 / 60 | 80s 39c | agility 13, strength 5, spirit 3 |
| 559340 Chain of Silent Hunger | 3 | 17 / 10 | 65 / 60 | 63s 48c | intellect 12, stamina 5, hasteRating 8 |
| 559341 Talisman of the Inner Echo | 3 | 17 / 10 | 65 / 60 | 1g 41s 30c | strength 7, stamina 7, hitRating 7 |
| 559342 Cape of the Azure Whisper | 3 | 17 / 10 | 65 / 60 | 10s 22c | stamina 14 |
| 559343 Mutated Heart Cloak | 3 | 17 / 10 | 65 / 60 | 11s 89c | spirit 9 |
| 559344 Cloak of the Other Side | 3 | 17 / 10 | 65 / 60 | 13s 80c | intellect 20 |
| 559345 Cape of the Last Feast | 3 | 17 / 10 | 65 / 60 | 12s 41c | agility 14 |
| 559346 Cloak of the Last Confessor | 3 | 17 / 10 | 65 / 60 | 11s 11c | strength 4, stamina 12 |
| 559347 Deceiver's Sigh | 3 | 17 / 10 | 65 / 60 | 1g 57s 13c |  |
| 559349 Mace of the Dauntless Jailer | 3 | 17 / 10 | 65 / 60 | 4g 4s 38c | strength 5, critRating 28 |
| 559350 Skull of the Former King | 3 | 17 / 10 | 65 / 60 | 54s 96c | intellect 6, spirit 11 |
| 559351 Excascepter of King Darkveil | 3 | 17 / 10 | 65 / 60 | 1g 76s 1c | intellect 14, stamina 13, spellPower 48 |
| 559352 Dark Instinct | 3 | 17 / 10 | 65 / 60 | 3c | agility 3, stamina 8, resilienceRating 4 |
| 559353 Glaive of the Bat God | 3 | 17 / 10 | 65 / 60 | 1g 91s 61c |  |
| 559355 Edict of the Sinister King | 3 | 17 / 10 | 65 / 60 | 2g 16s 91c | agility 6, stamina 12 |
| 559356 Emblem of the Spider Goddess | 3 | 17 / 10 | 65 / 60 | 1g 65s 44c | intellect 6, spirit 16 |
| 559357 Fang of the Chimeric Embryo | 3 | 17 / 10 | 65 / 60 | 3c | agility 10, stamina 5, resilienceRating 5 |
| 559360 Ancient Sigh Cloak | 3 | 17 / 10 | 65 / 60 | 10s 43c |  |
| 559361 Forgotten Sin Ring | 3 | 17 / 10 | 65 / 60 | 63s 48c | agility 8, stamina 8, hitRating 8 |
| 559362 Offered Flame Necklace | 3 | 17 / 10 | 65 / 60 | 76s 30c | agility 7, stamina 10, hitRating 7 |
| 559365 Cutter of the Spawn | 3 | 17 / 10 | 65 / 60 | 1g 99s 79c | strength 23, hitRating 10 |
| 875701 Cleansed Poison Sample Pendant | 3 | 20 / 14 | 65 / 60 | 1g 10s 23c | spirit 7, stamina 5, hasteRating 3, spellPower 3 |
| 875702 Fish on a Stick | 3 | 22 / 16 | 65 / 60 | 55s 95c |  |
| 875703 Beastmaster's Spear | 3 | 17 / 10 | 65 / 60 | 1g 62s 33c | agility 8, stamina 12 |
| 875704 Morphing Band | 3 | 61 / 60 | 65 / 60 | 1g 86s 68c | intellect 11, stamina 8, hasteRating 7, spellPower 10 |
| 875705 Purified Water Canister | 3 | 61 / 60 | 65 / 60 | 2g 20s 21c | spellPower 14 |
| 875706 Seraphim Circlet | 3 | 21 / 12 | 65 / 60 | 1g 5s 63c | strength 10, intellect 7, stamina 10, spellHealing 3 |
| 875707 Purging Stone | 3 | 28 / 20 | 65 / 60 | 1g 7s 33c | strength 8 |
| 875709 The Perfect Dose | 3 | 34 / 20 | 65 / 60 | 1g 9s 10c | agility 3, stamina 2 |
| 875710 Earth Aligned Amulet | 3 | 9 / 4 | 65 / 60 | 58s 68c | stamina 8 |
| 875711 Flaming Hammer | 3 | 15 / 10 | 65 / 60 | 1g 23s 93c | agility 8, intellect 8, stamina 4 |
| 875712 Band of Flowing Rivers | 3 | 34 / 20 | 65 / 60 | 1g 96s 68c | agility 5, intellect 5, hasteRating 5, spellHealing 4 |
| 875713 Windwalker's Greaves | 3 | 43 / 30 | 65 / 60 | 1g 24s 55c | agility 9, intellect 6, stamina 5, hasteRating 5 |
| 875714 Voidcaller's Pendant | 3 | 15 / 10 | 65 / 60 | 58s 68c | stamina 10, spellPower 7 |
| 875715 Disciplining Diary | 3 | 34 / 20 | 65 / 60 | 1g 28s 25c | intellect 5, spellPower 15, spellPenetration 5 |
| 875716 Warlock Mouthcover | 3 | 36 / 30 | 65 / 60 | 95s 53c | intellect 5, stamina 5, spellPower 13 |
| 875718 Infernal Staff | 3 | 53 / 50 | 65 / 60 | 3g 23s 78c | intellect 21, stamina 18, critSpellRating 1, spellPower 17 |
| 875720 Rookie Stance Shield | 3 | 15 / 10 | 65 / 60 | 52s 95c | stamina 10, blockRating 7 |
| 500838 Andriel's Blanket | 3 | 55 / 50 | 60 / 55 | 1g 31s 17c | intellect 7, stamina 5, hitRating 5, critRating 5, spellPenetration 6 |
| 500839 Cloak of Lost Friends | 3 | 55 / 50 | 60 / 55 | 1g 32s 22c | spirit 6, stamina 5, hasteRating 4, manaRegen 7, spellPower 6 |
| 500840 Drape of Thel'dralor | 3 | 55 / 50 | 60 / 55 | 1g 26s 44c | agility 5, stamina 5, hitRating 5, critRating 5, attackPower 7 |
| 500841 Caretaker's Cloak | 3 | 55 / 50 | 60 / 55 | 1g 20s 6c | strength 4, stamina 5, hitRating 5, attackPower 7, armorPenetrationRating 5 |
| 3595662 Dwarven Crossbow | 3 | 43 / 38 | 48 / 44 | 1g 35s 19c | agility 4, attackPower 5 |
| 217843 Apprentice's Cane | 3 | 35 / 30 | 40 / 36 | 70s 7c | intellect 10, stamina 7, spellPower 20 |
| 217844 Dustworn Saber | 3 | 35 / 30 | 40 / 36 | 45s 97c | agility 5, stamina 4, attackPower 6 |
| 217845 Defender's Wall | 3 | 35 / 30 | 40 / 36 | 35s 38c | strength 4, stamina 4, blockRating 5 |
| 217851 Junglewood Recurve | 3 | 35 / 30 | 40 / 36 | 47s 6c | agility 2, hitRating 2, critRating 2 |
| 500658 Shockzip's Saw Blade | 3 | 35 / 30 | 40 / 36 | 37s 5c | agility 4, stamina 4, defenseRating 5 |
| 217842 Bonechopper | 3 | 35 / 30 | 38 / 35 | 79s 85c | strength 7, stamina 8, attackPower 11 |
| 450584 Haunted Bouquet | 3 | 29 / 24 | 34 / 31 | 19s 76c | intellect 5, spirit 4 |
| 450585 Gutspill Cloak | 3 | 29 / 24 | 34 / 31 | 13s 97c | strength 5, stamina 5 |
| 450582 Fullmoon Howl | 3 | 25 / 20 | 30 / 27 | 18s 26c | strength 2, stamina 2 |
| 450579 Thresher's Tooth | 3 | 23 / 18 | 28 / 26 | 13s 26c | agility 3, attackPower 4, armorPenetrationRating 3 |
| 450930 Haren's Tankard | 3 | 21 / 16 | 26 / 24 | 13s 57c | strength 5 |
| 500818 Minervia's Pendant of Atonement | 3 | 20 / 15 | 25 / 18 | 6s 17c | health 1, intellect 5, spellPower 5 |
| 500819 Tome of Second Chances | 3 | 20 / 15 | 25 / 18 | 5s 84c | intellect 5, spirit 3, spellPower 3 |
| 450553 Mrlrgrl Pitchfork | 3 | 18 / 13 | 23 / 21 | 11s 50c |  |
| 450558 Terrible Defias Mixture | 3 | 18 / 13 | 23 / 21 | 10s 3c | agility 3 |
| 450560 Harvest Golem Scythe | 3 | 18 / 13 | 23 / 21 | 18s 69c | strength 3, stamina 4 |
| 500661 Tracker's Blade | 3 | 13 / 8 | 18 / 17 | 5s 83c | agility 2, critMeleeRating 1, attackPower 5 |
| 500662 Kargan's Mask | 3 | 13 / 8 | 18 / 17 | 5s 29c | strength 3, stamina 3, attackPower 4 |
| 500663 Icehide Cloak | 3 | 13 / 8 | 18 / 17 | 2s 95c | intellect 3, stamina 1, spellPower 3 |
| 255037 Grand Slam Sash | 3 | 11 / 6 | 12 / 11 | 1s 71c | intellect 3, stamina 2, spellPower 2 |
| 255038 Whirlwind Strap | 3 | 11 / 6 | 12 / 11 | 1s 71c | agility 1, stamina 1, attackPower 3 |
| 255039 Top-Rope Cinch | 3 | 11 / 6 | 12 / 11 | 1s 59c | intellect 3, stamina 2, spellPower 2 |
| 255040 Thundergrip Girdle | 3 | 11 / 6 | 12 / 11 | 1s 69c | agility 1, stamina 1, attackPower 3 |
| 255041 Voltage Chain | 3 | 11 / 6 | 12 / 11 | 1s 51c | intellect 3, stamina 2, spellPower 2 |
| 255042 Titan's Lock | 3 | 11 / 6 | 12 / 11 | 1s 67c | strength 1, stamina 1, attackPower 3 |
| 727 Notched Shortsword | 2 | 10 / 5 | 65 / 60 | 6s 13c |  |
| 744 Thunderbrew's Boot Flask | 2 | 44 / 40 | 65 / 60 | 54s 52c |  |
| 753 Dragonmaw Shortsword | 2 | 28 / 23 | 65 / 60 | 96s 6c | stamina 8 |
| 756 Tunnel Pick | 2 | 29 / 24 | 65 / 60 | 1g 24s 10c | agility 10, stamina 10 |
| 789 Stout Battlehammer | 2 | 22 / 17 | 65 / 60 | 49s 24c |  |
| 790 Forester's Axe | 2 | 23 / 18 | 65 / 60 | 50s 51c |  |
| 827 Wicked Blackjack | 2 | 17 / 12 | 65 / 60 | 5s 0c | strength 8 |
| 863 Gloom Reaper | 2 | 37 / 32 | 65 / 60 | 2g 24s 10c |  |
| 864 Knightly Longsword | 2 | 38 / 33 | 65 / 60 | 2g 42s 91c |  |
| 865 Leaden Mace | 2 | 31 / 26 | 65 / 60 | 1g 27s 40c |  |
| 866 Monk's Staff | 2 | 42 / 37 | 65 / 60 | 2g 32s 82c |  |
| 880 Staff of Horrors | 2 | 23 / 18 | 65 / 60 | 67s 30c |  |
| 885 Black Metal Axe | 2 | 24 / 19 | 65 / 60 | 57s 53c | strength 5, stamina 5 |
| 886 Black Metal Shortsword | 2 | 26 / 21 | 65 / 60 | 73s 74c |  |
| 892 Gnoll Casting Gloves | 2 | 22 / 17 | 65 / 60 | 9s 25c | spellPower 15 |
| 897 Madwolf Bracers | 2 | 29 / 24 | 65 / 60 | 25s 57c | agility 8, stamina 3 |
| 899 Venom Web Fang | 2 | 19 / 14 | 65 / 60 | 5s 0c |  |
| 911 Ironwood Treebranch | 2 | 25 / 20 | 65 / 60 | 83s 11c | strength 14, stamina 4 |
| 914 Large Ogre Chain Armor | 2 | 30 / 25 | 65 / 60 | 66s 74c | strength 15, stamina 1 |
| 920 Wicked Spiked Mace | 2 | 25 / 20 | 65 / 60 | 70s 54c | agility 8 |
| 1009 Compact Hammer | 2 | 13 / 8 | 65 / 60 | 12s 26c | stamina 8 |
| 1076 Defias Renegade Ring | 2 | 25 / 20 | 65 / 60 | 13s 0c | agility 5, stamina 5 |
| 1077 Defias Mage Ring | 2 | 26 / 21 | 65 / 60 | 50c | intellect 8, spirit 6 |
| 1131 Totem of Infliction | 2 | 25 / 18 | 65 / 60 | 22s 73c |  |
| 1172 Grayson's Torch | 2 | 21 / 15 | 65 / 60 | 19s 38c | spirit 5 |
| 1190 Overseer's Cloak | 2 | 20 / 10 | 65 / 60 | 5s 0c | stamina 9 |
| 1207 Murphstar | 2 | 39 / 34 | 65 / 60 | 2g 47s 30c |  |
| 1211 Gnoll War Harness | 2 | 15 / 10 | 65 / 60 | 8s 70c | strength 9, stamina 9 |
| 1214 Gnoll Punisher | 2 | 17 / 12 | 65 / 60 | 23s 26c | strength 8 |
| 1215 Support Girdle | 2 | 22 / 17 | 65 / 60 | 11s 74c | strength 7, stamina 5 |
| 1218 Heavy Gnoll War Club | 2 | 21 / 16 | 65 / 60 | 51s 61c | agility -23, strength 23 |
| 1219 Redridge Machete | 2 | 16 / 11 | 65 / 60 | 5s 0c | stamina 8 |
| 1220 Lupine Axe | 2 | 20 / 15 | 65 / 60 | 5s 0c | agility 16 |
| 1264 Headbasher | 2 | 26 / 22 | 65 / 60 | 86s 83c | strength 13, stamina 5 |
| 1270 Finely Woven Cloak | 2 | 15 / 12 | 65 / 60 | 5s 34c | spirit 12 |
| 1273 Forest Chain | 2 | 25 / 20 | 65 / 60 | 41s 42c | spirit 18, stamina 4 |
| 1275 Deputy Chain Coat | 2 | 25 / 19 | 65 / 60 | 41s 72c | spirit 14, stamina 8 |
| 1276 Fire Hardened Buckler | 2 | 27 / 18 | 65 / 60 | 55s 51c | spirit 11 |
| 1280 Cloaked Hood | 2 | 38 / 33 | 65 / 60 | 92s 41c | agility 10, stamina 10 |
| 1282 Sparkmetal Coif | 2 | 33 / 20 | 65 / 60 | 70s 63c | strength 9, stamina 8 |
| 1296 Blackrock Mace | 2 | 21 / 16 | 65 / 60 | 42s 5c | strength 8 |
| 1297 Robes of the Shadowcaster | 2 | 31 / 26 | 65 / 60 | 50s 97c | intellect 2, spirit 22 |
| 1299 Lesser Belt of the Spire | 2 | 22 / 17 | 65 / 60 | 9s 77c | spirit 6, stamina 8 |
| 1300 Lesser Staff of the Spire | 2 | 20 / 15 | 65 / 60 | 5s 0c | intellect 24 |
| 1302 Black Whelp Gloves | 2 | 18 / 14 | 65 / 60 | 6s 56c | agility 7, strength 5 |
| 1303 Bridgeworker's Gloves | 2 | 20 / 15 | 65 / 60 | 10s 46c | strength 9, spirit 4 |
| 1304 Riding Gloves | 2 | 20 / 15 | 65 / 60 | 7s 0c | intellect 8, spellPower 10 |
| 1306 Wolfmane Wristguards | 2 | 20 / 14 | 65 / 60 | 8s 81c | agility 5, stamina 5 |
| 1310 Smith's Trousers | 2 | 20 / 15 | 65 / 60 | 17s 89c | agility 8, strength 8 |
| 1314 Ghoul Fingers | 2 | 20 / 15 | 65 / 60 | 9s 7c | agility 6, strength 6 |
| 1317 Hardened Root Staff | 2 | 25 / 22 | 65 / 60 | 82s 79c | strength 2, spirit 22 |
| 1319 Ring of Iron Will | 2 | 25 / 15 | 65 / 60 | 9s 25c | spirit 4, stamina 7 |
| 1351 Fingerbone Bracers | 2 | 28 / 23 | 65 / 60 | 19s 22c | intellect 10, stamina 4 |
| 1387 Ghoulfang | 2 | 19 / 14 | 65 / 60 | 7s 50c |  |
| 1405 Foamspittle Staff | 2 | 17 / 12 | 65 / 60 | 29s 62c | spirit 21 |
| 1406 Pearl-encrusted Spear | 2 | 21 / 20 | 65 / 60 | 52s 0c | agility 13, stamina 6 |
| 1436 Frontier Britches | 2 | 17 / 10 | 65 / 60 | 11s 46c | agility 8, strength 8 |
| 1448 Blackrock Gauntlets | 2 | 20 / 15 | 65 / 60 | 10s 14c | agility 6, strength 6 |
| 1449 Minor Channeling Ring | 2 | 24 / 9 | 65 / 60 | 37s 50c | intellect 4, critRating 7 |
| 1455 Blackrock Champion's Axe | 2 | 24 / 19 | 65 / 60 | 73s 29c | strength 15 |
| 1457 Shadowhide Mace | 2 | 22 / 17 | 65 / 60 | 46s 26c | stamina 8 |
| 1458 Shadowhide Maul | 2 | 23 / 18 | 65 / 60 | 65s 59c | strength 12, stamina 6 |
| 1459 Shadowhide Scalper | 2 | 24 / 19 | 65 / 60 | 59s 51c | strength 8 |
| 1460 Shadowhide Two-handed Sword | 2 | 20 / 15 | 65 / 60 | 44s 21c | strength 9, stamina 9 |
| 1461 Slayer's Battle Axe | 2 | 25 / 20 | 65 / 60 | 84s 68c | agility 8, strength 10 |
| 1462 Ring of the Shadow | 2 | 25 / 20 | 65 / 60 | 26s 13c |  |
| 1465 Tigerbane | 2 | 38 / 33 | 65 / 60 | 2g 45s 63c |  |
| 1469 Scimitar of Atun | 2 | 19 / 14 | 65 / 60 | 29s 50c | agility 8 |
| 1480 Fist of the People's Militia | 2 | 17 / 9 | 65 / 60 | 23s 87c | strength 8 |
| 1490 Guardian Talisman | 2 | 50 / 38 | 65 / 60 | 54s 52c |  |
| 1521 Lumbering Ogre Axe | 2 | 44 / 39 | 65 / 60 | 2g 49s 45c | strength 15, stamina 7 |
| 1522 Headhunting Spear | 2 | 36 / 31 | 65 / 60 | 2g 55s 61c | agility 14, spirit 8 |
| 1523 Huge Stone Club | 2 | 36 / 31 | 65 / 60 | 2g 56s 53c | stamina 17 |
| 1547 Shield of the Faith | 2 | 30 / 23 | 65 / 60 | 58s 4c | spirit 11 |
| 1557 Buckler of the Seas | 2 | 20 / 15 | 65 / 60 | 22s 98c | spirit 11 |
| 1560 Bluegill Sandals | 2 | 21 / 16 | 65 / 60 | 12s 85c | intellect 6, spirit 12 |
| 1561 Harvester's Robe | 2 | 15 / 8 | 65 / 60 | 6s 72c | spirit 10, stamina 10 |
| 1566 Edge of the People's Militia | 2 | 17 / 9 | 65 / 60 | 28s 32c | stamina 16 |
| 1604 Chromatic Sword | 2 | 45 / 40 | 65 / 60 | 2g 44s 5c |  |
| 1608 Skullcrusher Mace | 2 | 47 / 42 | 65 / 60 | 1g 18s 38c |  |
| 1613 Spiritchaser Staff | 2 | 44 / 39 | 65 / 60 | 2g 48s 57c |  |
| 1624 Skullsplitter Helm | 2 | 43 / 38 | 65 / 60 | 1g 54s 31c | agility 11, stamina 12 |
| 1625 Exquisite Flamberge | 2 | 41 / 36 | 65 / 60 | 2g 14s 72c |  |
| 1639 Grinning Axe | 2 | 49 / 44 | 65 / 60 | 1g 77s 88c |  |
| 1640 Monstrous War Axe | 2 | 42 / 37 | 65 / 60 | 2g 18s 78c |  |
| 1659 Engineering Gloves | 2 | 40 / 35 | 65 / 60 | 53s 42c | intellect 9, spellPower 10 |
| 1664 Spellforce Rod | 2 | 41 / 36 | 65 / 60 | 2g 13s 84c | spellPower 35 |
| 1677 Drake-scale Vest | 2 | 46 / 41 | 65 / 60 | 1g 26s 17c | strength 15, spirit 8 |
| 1679 Korg Bat | 2 | 36 / 31 | 65 / 60 | 2g 40s 89c | strength 13, stamina 5 |
| 1832 Lucky Trousers | 2 | 17 / 10 | 65 / 60 | 9s 6c | spirit 10, stamina 7, spellPower 7 |
| 1893 Miner's Revenge | 2 | 20 / 15 | 65 / 60 | 44s 38c | strength 15 |
| 1925 Defias Rapier | 2 | 16 / 11 | 65 / 60 | 19s 70c | agility 8 |
| 1928 Defias Mage Staff | 2 | 16 / 11 | 65 / 60 | 24s 90c | intellect 24 |
| 1938 Block Mallet | 2 | 22 / 17 | 65 / 60 | 49s 5c | stamina 8 |
| 1955 Dragonmaw Chain Boots | 2 | 27 / 22 | 65 / 60 | 39s 34c | agility 4, stamina 9 |
| 1958 Petrified Shinbone | 2 | 17 / 12 | 65 / 60 | 24s 39c | stamina 8 |
| 1959 Cold Iron Pick | 2 | 17 / 12 | 65 / 60 | 30s 59c | spirit 15, stamina 8 |
| 1986 Gutrender | 2 | 41 / 36 | 65 / 60 | 2g 16s 27c |  |
| 1988 Chief Brigadier Gauntlets | 2 | 38 / 33 | 65 / 60 | 71s 31c | strength 6, spirit 5, stamina 6 |
| 1990 Ballast Maul | 2 | 36 / 31 | 65 / 60 | 2g 51s 93c |  |
| 1991 Goblin Power Shovel | 2 | 34 / 29 | 65 / 60 | 2g 8s 94c | agility 12, strength 7 |
| 1993 Ogremind Ring | 2 | 36 / 31 | 65 / 60 | 42s 0c | intellect 10, spirit 4 |
| 1994 Ebonclaw Reaver | 2 | 46 / 41 | 65 / 60 | 1g 4s 35c |  |
| 1996 Voodoo Band | 2 | 37 / 32 | 65 / 60 | 34s 40c | intellect 10, spirit 4 |
| 1997 Pressed Felt Robe | 2 | 34 / 29 | 65 / 60 | 63s 48c | intellect 5, spirit 20 |
| 1998 Bloodscalp Channeling Staff | 2 | 33 / 28 | 65 / 60 | 1g 81s 0c | spellPower 34 |
| 2000 Archeus | 2 | 35 / 25 | 65 / 60 | 2g 20s 68c |  |
| 2013 Cryptbone Staff | 2 | 26 / 21 | 65 / 60 | 91s 12c | strength 7, intellect 11, spirit 7 |
| 2014 Black Metal Greatsword | 2 | 29 / 24 | 65 / 60 | 1g 21s 74c | strength 9, stamina 9 |
| 2015 Black Metal War Axe | 2 | 28 / 23 | 65 / 60 | 1g 11s 10c | strength 15 |
| 2017 Glowing Leather Bracers | 2 | 28 / 23 | 65 / 60 | 22s 39c | agility 3, stamina 8 |
| 2018 Skeletal Longsword | 2 | 27 / 22 | 65 / 60 | 81s 73c | stamina 8 |
| 2021 Green Carapace Shield | 2 | 21 / 16 | 65 / 60 | 25s 65c |  |
| 2032 Gallan Cuffs | 2 | 36 / 27 | 65 / 60 | 41s 64c | intellect 10, stamina 4 |
| 2033 Ambassador's Boots | 2 | 25 / 22 | 65 / 60 | 24s 19c | agility 6, stamina 6 |
| 2034 Scholarly Robes | 2 | 25 / 20 | 65 / 60 | 25s 90c | intellect 5, spirit 19 |
| 2035 Sword of the Night Sky | 2 | 24 / 19 | 65 / 60 | 57s 52c | agility 5, strength 5 |
| 2036 Dusty Mining Gloves | 2 | 18 / 14 | 65 / 60 | 6s 46c | agility 5, strength 7 |
| 2037 Tunneler's Boots | 2 | 18 / 14 | 65 / 60 | 11s 73c | spirit 6, stamina 9 |
| 2046 Bluegill Kukri | 2 | 24 / 19 | 65 / 60 | 61s 54c | strength 8 |
| 2058 Kazon's Maul | 2 | 27 / 22 | 65 / 60 | 1g 4s 93c | strength 12, stamina 6 |
| 2072 Dwarven Magestaff | 2 | 27 / 22 | 65 / 60 | 1g 10s 35c |  |
| 2073 Dwarven Hatchet | 2 | 15 / 10 | 65 / 60 | 18s 57c |  |
| 2074 Solid Shortblade | 2 | 18 / 14 | 65 / 60 | 26s 36c | strength 5, stamina 5 |
| 2075 Priest's Mace | 2 | 12 / 7 | 65 / 60 | 9s 67c |  |
| 2077 Magician Staff | 2 | 29 / 24 | 65 / 60 | 1g 26s 48c |  |
| 2078 Northern Shortsword | 2 | 18 / 13 | 65 / 60 | 26s 76c |  |
| 2079 Sergeant's Warhammer | 2 | 17 / 12 | 65 / 60 | 23s 35c |  |
| 2080 Hillborne Axe | 2 | 34 / 29 | 65 / 60 | 1g 64s 77c |  |
| 2084 Darksteel Bastard Sword | 2 | 30 / 25 | 65 / 60 | 1g 42s 74c | strength 11, spirit 10 |
| 2089 Scrimshaw Dagger | 2 | 18 / 14 | 65 / 60 | 27s 84c | stamina 8 |
| 2140 Carving Knife | 2 | 11 / 6 | 65 / 60 | 8s 8c |  |
| 2166 Foreman's Leggings | 2 | 20 / 15 | 65 / 60 | 20s 28c | agility 6, strength 6, stamina 6 |
| 2167 Foreman's Gloves | 2 | 20 / 15 | 65 / 60 | 8s 48c | attackPower 16 |
| 2168 Foreman's Boots | 2 | 21 / 16 | 65 / 60 | 11s 75c | intellect 5, stamina 10 |
| 2175 Shadowhide Battle Axe | 2 | 23 / 18 | 65 / 60 | 67s 8c | strength 12, stamina 6 |
| 2218 Craftsman's Dagger | 2 | 13 / 8 | 65 / 60 | 12s 53c | agility 8 |
| 2226 Ogremage Staff | 2 | 27 / 22 | 65 / 60 | 1g 2s 95c | strength 18, intellect -8 |
| 2227 Heavy Ogre War Axe | 2 | 27 / 22 | 65 / 60 | 1g 3s 34c | strength 11, stamina 8 |
| 2230 Gloves of Brawn | 2 | 24 / 21 | 65 / 60 | 17s 86c | strength 10 |
| 2231 Inferno Robe | 2 | 40 / 17 | 65 / 60 | 1g 9s 67c | spellPower 21 |
| 2232 Dark Runner Boots | 2 | 25 / 20 | 65 / 60 | 20s 33c | spirit 5, stamina 9 |
| 2233 Shadow Weaver Leggings | 2 | 27 / 22 | 65 / 60 | 42s 26c | agility 10, spirit 10 |
| 2234 Nightwalker Armor | 2 | 30 / 25 | 65 / 60 | 45s 17c | stamina 6, spellPower 16 |
| 2241 Desperado Cape | 2 | 20 / 15 | 65 / 60 | 10s 22c | stamina 9 |
| 2254 Icepane Warhammer | 2 | 12 / 7 | 65 / 60 | 12s 67c | strength 15 |
| 2263 Phytoblade | 2 | 25 / 20 | 65 / 60 | 65s 49c |  |
| 2545 Malleable Chain Leggings | 2 | 26 / 18 | 65 / 60 | 44s 93c | agility 4, strength 10, stamina 4 |
| 2566 Sacrificial Robes | 2 | 27 / 22 | 65 / 60 | 33s 7c | spirit 16, stamina 6 |
| 2620 Augural Shroud | 2 | 39 / 34 | 65 / 60 | 75s 34c | intellect 10, stamina 5, spellPower 11 |
| 2621 Cowl of Necromancy | 2 | 36 / 31 | 65 / 60 | 58s 94c | intellect 29, stamina -10 |
| 2622 Nimar's Tribal Headdress | 2 | 37 / 32 | 65 / 60 | 65s 8c | intellect 7, spirit 10, stamina 6 |
| 2623 Holy Diadem | 2 | 41 / 36 | 65 / 60 | 88s 87c | spirit 11, stamina 11 |
| 2624 Thinking Cap | 2 | 42 / 37 | 65 / 60 | 96s 32c | intellect 21 |
| 2632 Curved Dagger | 2 | 14 / 9 | 65 / 60 | 15s 15c |  |
| 2694 Settler's Leggings | 2 | 17 / 9 | 65 / 60 | 13s 49c | agility 10, spirit 10 |
| 2778 Cheap Blunderbuss | 2 | 13 / 8 | 65 / 60 | 3s 69c | intellect 3, spellPower 5 |
| 2805 Yeti Fur Cloak | 2 | 34 / 29 | 65 / 60 | 47s 5c | agility 8, spirit 4 |
| 2817 Soft Leather Tunic | 2 | 12 / 6 | 65 / 60 | 5s 3c | stamina 15 |
| 2818 Stretched Leather Trousers | 2 | 15 / 12 | 65 / 60 | 9s 9c | agility 8, strength 8 |
| 2819 Cross Dagger | 2 | 28 / 23 | 65 / 60 | 95s 77c |  |
| 2820 Nifty Stopwatch | 2 | 50 / 35 | 65 / 60 | 54s 52c |  |
| 2902 Cloak of the Faith | 2 | 30 / 23 | 65 / 60 | 32s 64c | spirit 6, stamina 6 |
| 2903 Daryl's Hunting Bow | 2 | 15 / 11 | 65 / 60 | 12s 90c |  |
| 2904 Daryl's Hunting Rifle | 2 | 16 / 11 | 65 / 60 | 14s 89c |  |
| 2906 Darkshire Mail Leggings | 2 | 26 / 22 | 65 / 60 | 45s 26c | strength 9, spirit 9 |
| 2907 Dwarven Tree Chopper | 2 | 20 / 16 | 65 / 60 | 43s 89c | expertiseRating 19 |
| 2908 Thornblade | 2 | 20 / 16 | 65 / 60 | 35s 25c | agility 8 |
| 2910 Gold Militia Boots | 2 | 25 / 15 | 65 / 60 | 31s 44c | strength 5, stamina 8 |
| 2913 Silk Mantle of Gamn | 2 | 28 / 25 | 65 / 60 | 28s 84c | intellect 12, spirit 8 |
| 2916 Gold Lion Shield | 2 | 34 / 26 | 65 / 60 | 65s 57c | strength 2, spirit 3, stamina 6 |
| 2917 Tranquil Ring | 2 | 33 / 26 | 65 / 60 | 13s 30c | intellect 2, spirit 12 |
| 2943 Eye of Paleth | 2 | 31 / 22 | 65 / 60 | 10s 75c |  |
| 2949 Mariner Boots | 2 | 25 / 20 | 65 / 60 | 25s 98c | agility 2, stamina 11 |
| 2950 Icicle Rod | 2 | 25 / 20 | 65 / 60 | 86s 92c | intellect 12, spellPower 22 |
| 2953 Watch Master's Cloak | 2 | 33 / 20 | 65 / 60 | 46s 43c | agility 9 |
| 2954 Night Watch Pantaloons | 2 | 33 / 20 | 65 / 60 | 62s 13c | intellect 10, spellPower 14 |
| 2955 First Mate Hat | 2 | 40 / 35 | 65 / 60 | 86s 24c | spirit 10, stamina 11 |
| 2957 Journeyman's Vest | 2 | 11 / 6 | 65 / 60 | 2s 99c | spirit 20 |
| 2958 Journeyman's Pants | 2 | 10 / 5 | 65 / 60 | 14s 85c | spirit 19 |
| 2961 Burnt Leather Vest | 2 | 11 / 6 | 65 / 60 | 3s 90c | spirit 20 |
| 2962 Burnt Leather Breeches | 2 | 10 / 5 | 65 / 60 | 3s 1c | agility 14 |
| 2965 Warrior's Tunic | 2 | 11 / 6 | 65 / 60 | 4s 74c | strength 13 |
| 2966 Warrior's Pants | 2 | 10 / 5 | 65 / 60 | 3s 66c | stamina 14 |
| 2969 Spellbinder Vest | 2 | 17 / 12 | 65 / 60 | 9s 55c | intellect 22 |
| 2970 Spellbinder Pants | 2 | 16 / 11 | 65 / 60 | 8s 33c | intellect 13, stamina 8 |
| 2973 Hunting Tunic | 2 | 17 / 12 | 65 / 60 | 12s 11c | agility 6, stamina 12 |
| 2974 Hunting Pants | 2 | 16 / 11 | 65 / 60 | 9s 82c | agility 11, spirit 8 |
| 2976 Hunting Gloves | 2 | 15 / 10 | 65 / 60 | 4s 30c | agility 9, stamina 4 |
| 2977 Veteran Armor | 2 | 16 / 11 | 65 / 60 | 11s 91c | strength 10, stamina 7 |
| 2978 Veteran Leggings | 2 | 15 / 10 | 65 / 60 | 10s 40c | agility 8, strength 8 |
| 2980 Veteran Gloves | 2 | 15 / 10 | 65 / 60 | 5s 24c | strength 10 |
| 2981 Seer's Robe | 2 | 21 / 16 | 65 / 60 | 16s 22c | intellect 17, spirit 8 |
| 2982 Seer's Pants | 2 | 20 / 15 | 65 / 60 | 14s 15c | spirit 13, stamina 8 |
| 2983 Seer's Boots | 2 | 17 / 12 | 65 / 60 | 7s 1c | intellect 4, stamina 11 |
| 2984 Seer's Gloves | 2 | 18 / 13 | 65 / 60 | 5s 39c | spirit 14 |
| 2985 Inscribed Leather Breastplate | 2 | 21 / 16 | 65 / 60 | 20s 57c | spirit 7, stamina 12 |
| 2986 Inscribed Leather Pants | 2 | 20 / 15 | 65 / 60 | 17s 95c | intellect 10, stamina 10 |
| 2987 Inscribed Leather Boots | 2 | 18 / 13 | 65 / 60 | 10s 22c | agility 5, stamina 8 |
| 2988 Inscribed Leather Gloves | 2 | 19 / 14 | 65 / 60 | 7s 86c | agility 6, spirit 9 |
| 2989 Burnished Tunic | 2 | 21 / 16 | 65 / 60 | 25s 5c | strength 11, stamina 6 |
| 2990 Burnished Leggings | 2 | 21 / 16 | 65 / 60 | 23s 33c | strength 9, spirit 9 |
| 2991 Burnished Boots | 2 | 21 / 16 | 65 / 60 | 17s 64c | strength 4, stamina 8 |
| 2992 Burnished Gloves | 2 | 20 / 15 | 65 / 60 | 10s 22c | agility 4, strength 8 |
| 3000 Brood Mother Carapace | 2 | 10 / 5 | 65 / 60 | 2s 98c | stamina 15 |
| 3011 Feathered Headdress | 2 | 36 / 31 | 65 / 60 | 71s 18c | intellect 12, spirit 11 |
| 3018 Hide of Lupos | 2 | 23 / 18 | 65 / 60 | 15s 63c | agility 6, stamina 4 |
| 3019 Noble's Robe | 2 | 18 / 13 | 65 / 60 | 5s 0c | spirit 8, stamina 8, critRating 3, spellPower 5 |
| 3022 Bluegill Breeches | 2 | 23 / 18 | 65 / 60 | 27s 14c | agility 14 |
| 3036 Heavy Shortbow | 2 | 15 / 10 | 65 / 60 | 12s 90c |  |
| 3037 Whipwood Recurve Bow | 2 | 34 / 29 | 65 / 60 | 1g 20s 36c |  |
| 3039 Short Ash Bow | 2 | 23 / 18 | 65 / 60 | 40s 26c |  |
| 3040 Hunter's Muzzle Loader | 2 | 19 / 14 | 65 / 60 | 23s 51c | agility 4, stamina 4 |
| 3041 "Mage-Eye" Blunderbuss | 2 | 31 / 26 | 65 / 60 | 94s 24c | intellect 5, hitRating 3 |
| 3042 BKP "Sparrow" Smallbore | 2 | 33 / 28 | 65 / 60 | 1g 14s 44c | agility 3, critRating 2 |
| 3045 Lambent Scale Boots | 2 | 27 / 22 | 65 / 60 | 39s 35c | spirit 5, stamina 9 |
| 3047 Lambent Scale Gloves | 2 | 27 / 22 | 65 / 60 | 26s 31c | agility 4, strength 8 |
| 3048 Lambent Scale Legguards | 2 | 26 / 21 | 65 / 60 | 48s 0c | agility 6, strength 10 |
| 3049 Lambent Scale Breastplate | 2 | 27 / 22 | 65 / 60 | 52s 98c | spirit 5, stamina 14 |
| 3053 Humbert's Chestpiece | 2 | 28 / 23 | 65 / 60 | 53s 52c | strength 13 |
| 3055 Forest Leather Chestpiece | 2 | 26 / 21 | 65 / 60 | 38s 16c | spirit 14, stamina 8 |
| 3056 Forest Leather Pants | 2 | 26 / 21 | 65 / 60 | 38s 30c | agility 10, spirit 10 |
| 3057 Forest Leather Boots | 2 | 24 / 19 | 65 / 60 | 22s 58c | strength 6, stamina 6 |
| 3058 Forest Leather Gloves | 2 | 25 / 20 | 65 / 60 | 17s 7c | agility 6, stamina 6 |
| 3065 Bright Boots | 2 | 23 / 18 | 65 / 60 | 16s 45c | spirit 4, stamina 10 |
| 3066 Bright Gloves | 2 | 24 / 19 | 65 / 60 | 12s 44c | intellect 9, spirit 9 |
| 3067 Bright Pants | 2 | 26 / 21 | 65 / 60 | 31s 88c | spirit 10, stamina 10 |
| 3069 Bright Robe | 2 | 27 / 22 | 65 / 60 | 35s 32c | intellect 8, spirit 16 |
| 3072 Smoldering Robe | 2 | 26 / 21 | 65 / 60 | 30s 19c | spirit 10, stamina 10 |
| 3073 Smoldering Pants | 2 | 26 / 21 | 65 / 60 | 30s 30c | spellPower 19 |
| 3074 Smoldering Gloves | 2 | 24 / 19 | 65 / 60 | 11s 91c | spirit 10, stamina 6 |
| 3076 Smoldering Boots | 2 | 23 / 18 | 65 / 60 | 15s 92c | spirit 14 |
| 3079 Skorn's Rifle | 2 | 12 / 6 | 65 / 60 | 7s 44c |  |
| 3103 Coldridge Hammer | 2 | 12 / 6 | 65 / 60 | 11s 67c | strength 10, spirit 10 |
| 3154 Thelsamar Axe | 2 | 18 / 13 | 65 / 60 | 27s 36c | agility 8 |
| 3160 Ironplate Buckler | 2 | 15 / 9 | 65 / 60 | 11s 76c | stamina 4 |
| 3161 Robe of the Keeper | 2 | 15 / 9 | 65 / 60 | 7s 38c | stamina 15 |
| 3166 Ironheart Chain | 2 | 15 / 9 | 65 / 60 | 10s 20c | stamina 15 |
| 3184 Hook Dagger | 2 | 20 / 15 | 65 / 60 | 34s 87c |  |
| 3185 Acrobatic Staff | 2 | 34 / 29 | 65 / 60 | 2g 2s 20c |  |
| 3186 Viking Sword | 2 | 30 / 25 | 65 / 60 | 1g 10s 90c |  |
| 3187 Sacrificial Kris | 2 | 44 / 39 | 65 / 60 | 1g 93s 12c |  |
| 3192 Short Bastard Sword | 2 | 12 / 7 | 65 / 60 | 12s 40c |  |
| 3193 Oak Mallet | 2 | 21 / 16 | 65 / 60 | 51s 81c |  |
| 3195 Barbaric Battle Axe | 2 | 18 / 13 | 65 / 60 | 34s 32c |  |
| 3196 Edged Bastard Sword | 2 | 18 / 13 | 65 / 60 | 34s 44c |  |
| 3197 Stonecutter Claymore | 2 | 35 / 30 | 65 / 60 | 2g 32s 39c |  |
| 3198 Battering Hammer | 2 | 23 / 18 | 65 / 60 | 68s 55c |  |
| 3199 Battle Slayer | 2 | 22 / 17 | 65 / 60 | 56s 55c |  |
| 3201 Barbarian War Axe | 2 | 28 / 23 | 65 / 60 | 1g 12s 42c |  |
| 3202 Forest Leather Bracers | 2 | 24 / 19 | 65 / 60 | 14s 61c | agility 9 |
| 3204 Deepwood Bracers | 2 | 26 / 21 | 65 / 60 | 18s 79c | spirit 2, stamina 9 |
| 3205 Inscribed Leather Bracers | 2 | 17 / 12 | 65 / 60 | 5s 0c | intellect 7, spellPower 7 |
| 3206 Cavalier Two-hander | 2 | 28 / 23 | 65 / 60 | 1g 14s 56c |  |
| 3208 Conk Hammer | 2 | 48 / 43 | 65 / 60 | 1g 58s 62c |  |
| 3209 Ancient War Sword | 2 | 32 / 23 | 65 / 60 | 1g 40s 78c | strength 11, stamina 7 |
| 3210 Brutal War Axe | 2 | 30 / 25 | 65 / 60 | 1g 40s 68c |  |
| 3211 Burnished Bracers | 2 | 19 / 14 | 65 / 60 | 9s 33c | strength 5, stamina 5 |
| 3212 Lambent Scale Bracers | 2 | 26 / 21 | 65 / 60 | 23s 23c | strength 3, stamina 7 |
| 3217 Foreman Belt | 2 | 15 / 10 | 65 / 60 | 3s 38c | spirit 7, stamina 7 |
| 3223 Frostmane Scepter | 2 | 11 / 6 | 65 / 60 | 7s 67c | stamina 8 |
| 3227 Nightbane Staff | 2 | 23 / 18 | 65 / 60 | 65s 85c |  |
| 3229 Tarantula Silk Sash | 2 | 23 / 18 | 65 / 60 | 10s 61c | intellect 13, spellPower 5 |
| 3231 Cutthroat Pauldrons | 2 | 25 / 20 | 65 / 60 | 31s 67c | strength 7, stamina 7 |
| 3235 Ring of Scorn | 2 | 20 / 10 | 65 / 60 | 8s 25c | spirit -8, stamina 11 |
| 3282 Battle Chain Pants | 2 | 12 / 7 | 65 / 60 | 5s 89c | strength 8, stamina 8 |
| 3283 Battle Chain Tunic | 2 | 13 / 8 | 65 / 60 | 7s 39c | agility 6, strength 11 |
| 3287 Tribal Pants | 2 | 12 / 7 | 65 / 60 | 5s 0c | agility 8, strength 8 |
| 3288 Tribal Vest | 2 | 13 / 8 | 65 / 60 | 6s 27c | agility 12, stamina 6 |
| 3291 Ancestral Woollies | 2 | 13 / 8 | 65 / 60 | 5s 7c | spirit 19 |
| 3292 Ancestral Tunic | 2 | 13 / 8 | 65 / 60 | 5s 9c | intellect 15, stamina 8 |
| 3302 Brackwater Boots | 2 | 15 / 10 | 65 / 60 | 7s 98c | stamina 11 |
| 3305 Brackwater Leggings | 2 | 16 / 11 | 65 / 60 | 12s 32c | agility 7, stamina 10 |
| 3306 Brackwater Vest | 2 | 18 / 13 | 65 / 60 | 5s 0c | strength 10, stamina 7 |
| 3307 Barbaric Cloth Boots | 2 | 15 / 10 | 65 / 60 | 5s 40c | intellect 11, stamina 5 |
| 3308 Barbaric Cloth Gloves | 2 | 15 / 10 | 65 / 60 | 3s 61c | spirit 9, stamina 4, spellPower 4 |
| 3309 Barbaric Loincloth | 2 | 16 / 11 | 65 / 60 | 8s 33c | intellect 8, spellPower 16 |
| 3310 Barbaric Cloth Vest | 2 | 18 / 13 | 65 / 60 | 11s 6c | intellect 7, stamina 13 |
| 3313 Ceremonial Leather Harness | 2 | 18 / 13 | 65 / 60 | 12s 98c | agility 11, spirit 9 |
| 3314 Ceremonial Leather Gloves | 2 | 15 / 10 | 65 / 60 | 4s 28c | agility 6, strength 6 |
| 3315 Ceremonial Leather Loincloth | 2 | 17 / 12 | 65 / 60 | 11s 38c | strength 9, spirit 9 |
| 3336 Flesh Piercer | 2 | 29 / 24 | 65 / 60 | 99s 67c |  |
| 3341 Gauntlets of Ogre Strength | 2 | 32 / 27 | 65 / 60 | 40s 55c | strength 3, attackPower 16 |
| 3344 Captain Sanders' Sash | 2 | 15 / 10 | 65 / 60 | 3s 65c | spirit 7, stamina 7 |
| 3345 Silk Wizard Hat | 2 | 37 / 32 | 65 / 60 | 68s 1c | intellect 12, spirit 11 |
| 3392 Ringed Helm | 2 | 30 / 25 | 65 / 60 | 41s 59c | spirit 9, stamina 10 |
| 3400 Lucine Longsword | 2 | 25 / 22 | 65 / 60 | 65s 27c | stamina 8 |
| 3429 Guardsman Belt | 2 | 24 / 19 | 65 / 60 | 14s 66c | agility 6, stamina 6 |
| 3430 Sniper Rifle | 2 | 44 / 39 | 65 / 60 | 2g 75s 68c |  |
| 3431 Bone-studded Leather | 2 | 25 / 19 | 65 / 60 | 33s 39c | agility 2, strength 9, stamina 8 |
| 3440 Bonecracker | 2 | 13 / 7 | 65 / 60 | 16s 2c | strength 15 |
| 3446 Darkwood Staff | 2 | 13 / 7 | 65 / 60 | 14s 82c | stamina 16 |
| 3449 Mystic Shawl | 2 | 15 / 12 | 65 / 60 | 5s 18c | intellect 13 |
| 3450 Faerleia's Shield | 2 | 15 / 12 | 65 / 60 | 11s 9c | strength 7 |
| 3451 Nightglow Concoction | 2 | 18 / 9 | 65 / 60 | 12s 15c | spirit 5 |
| 3452 Ceranium Rod | 2 | 22 / 10 | 65 / 60 | 58s 5c | stamina 16 |
| 3457 Stamped Trousers | 2 | 18 / 12 | 65 / 60 | 11s 10c | intellect 12, spirit 12 |
| 3458 Rugged Mail Gloves | 2 | 18 / 12 | 65 / 60 | 8s 36c | strength 9, stamina 3 |
| 3461 High Robe of the Adjudicator | 2 | 24 / 10 | 65 / 60 | 25s 15c | intellect 5, spirit 19 |
| 3462 Talonstrike | 2 | 24 / 10 | 65 / 60 | 57s 9c | agility 8 |
| 3493 Raptor's End | 2 | 30 / 22 | 65 / 60 | 81s 2c |  |
| 3511 Cloak of the People's Militia | 2 | 15 / 10 | 65 / 60 | 5s 36c | agility 9 |
| 3555 Robe of Solomon | 2 | 25 / 19 | 65 / 60 | 25s 81c | spirit 6, stamina 14 |
| 3556 Dread Mage Hat | 2 | 30 / 25 | 65 / 60 | 32s 15c | intellect 11, spirit 11 |
| 3558 Fen Keeper Robe | 2 | 25 / 20 | 65 / 60 | 26s 11c | spirit 20 |
| 3559 Night Watch Gauntlets | 2 | 21 / 17 | 65 / 60 | 11s 85c | agility 2, strength 9 |
| 3560 Mantle of Honor | 2 | 35 / 20 | 65 / 60 | 52s 57c | intellect 10, spirit 10 |
| 3561 Resilient Poncho | 2 | 26 / 18 | 65 / 60 | 22s 38c | stamina 9 |
| 3562 Belt of Vindication | 2 | 27 / 22 | 65 / 60 | 20s 59c | agility 9, stamina 4 |
| 3563 Seafarer's Pantaloons | 2 | 20 / 15 | 65 / 60 | 13s 94c | spirit 10, stamina 10 |
| 3565 Beerstained Gloves | 2 | 20 / 20 | 65 / 60 | 7s 2c | stamina 7, spellPower 9 |
| 3566 Raptorbane Armor | 2 | 29 / 22 | 65 / 60 | 50s 58c | stamina 10 |
| 3567 Dwarven Fishing Pole | 2 | 19 / 20 | 65 / 60 | 23s 7c |  |
| 3569 Vicar's Robe | 2 | 26 / 21 | 65 / 60 | 31s 55c | spirit 14, stamina 8 |
| 3570 Bonegrinding Pestle | 2 | 16 / 9 | 65 / 60 | 20s 99c | strength 8 |
| 3571 Trogg Beater | 2 | 21 / 16 | 65 / 60 | 52s 97c | stamina 16 |
| 3572 Daryl's Shortsword | 2 | 17 / 11 | 65 / 60 | 24s 31c | agility 8 |
| 3578 Harvester's Pants | 2 | 15 / 8 | 65 / 60 | 8s 50c | agility 8, spirit 12 |
| 3581 Serrated Knife | 2 | 18 / 12 | 65 / 60 | 26s 16c | agility 5, stamina 5 |
| 3582 Acidproof Cloak | 2 | 18 / 9 | 65 / 60 | 7s 88c | stamina 9 |
| 3585 Camouflaged Tunic | 2 | 22 / 10 | 65 / 60 | 23s 84c | agility 5, stamina 14 |
| 3586 Logsplitter | 2 | 16 / 9 | 65 / 60 | 25s 86c | strength 11, stamina 7 |
| 3645 Seer's Cuffs | 2 | 17 / 12 | 65 / 60 | 4s 74c | intellect 5, spirit 10 |
| 3647 Bright Bracers | 2 | 23 / 18 | 65 / 60 | 10s 85c | intellect 13 |
| 3651 Veteran Shield | 2 | 15 / 10 | 65 / 60 | 10s 88c | strength 7 |
| 3652 Hunting Buckler | 2 | 14 / 9 | 65 / 60 | 9s 11c | intellect 6, stamina 6 |
| 3653 Ceremonial Buckler | 2 | 15 / 10 | 65 / 60 | 10s 97c | spirit 11 |
| 3654 Brackwater Shield | 2 | 14 / 9 | 65 / 60 | 9s 18c | agility 5, stamina 5 |
| 3655 Burnished Shield | 2 | 21 / 16 | 65 / 60 | 25s 56c | strength 4, stamina 6 |
| 3656 Lambent Scale Shield | 2 | 27 / 22 | 65 / 60 | 52s 92c | strength 6, stamina 3 |
| 3733 Orcish War Chain | 2 | 23 / 17 | 65 / 60 | 31s 74c | strength 11, stamina 6 |
| 3739 Skull Ring | 2 | 25 / 20 | 65 / 60 | 25s 0c | intellect 6, stamina 6 |
| 3740 Decapitating Sword | 2 | 24 / 19 | 65 / 60 | 61s 32c |  |
| 3741 Stomping Boots | 2 | 24 / 21 | 65 / 60 | 23s 8c | agility 6, strength 6 |
| 3742 Bow of Plunder | 2 | 28 / 17 | 65 / 60 | 71s 56c |  |
| 3743 Sentry Buckler | 2 | 28 / 17 | 65 / 60 | 61s 28c | intellect 2, spirit 11 |
| 3747 Meditative Sash | 2 | 30 / 24 | 65 / 60 | 27s 31c | spirit 7, stamina 8 |
| 3749 High Apothecary Cloak | 2 | 30 / 24 | 65 / 60 | 33s 2c | spirit 9, stamina 4 |
| 3750 Ribbed Breastplate | 2 | 30 / 26 | 65 / 60 | 54s 52c | strength 7, spirit 7, stamina 7 |
| 3751 Mercenary Leggings | 2 | 30 / 26 | 65 / 60 | 54s 52c | agility 8, strength 8 |
| 3752 Grunt Vest | 2 | 22 / 17 | 65 / 60 | 18s 65c | spirit 10, spellPower 14 |
| 3753 Shepherd's Girdle | 2 | 34 / 30 | 65 / 60 | 40s 89c | intellect 7, stamina 8 |
| 3754 Shepherd's Gloves | 2 | 33 / 30 | 65 / 60 | 37s 31c | agility 6, strength 7 |
| 3755 Fish Gutter | 2 | 32 / 25 | 65 / 60 | 89s 83c | spirit 11 |
| 3758 Crusader Belt | 2 | 33 / 26 | 65 / 60 | 45s 44c | strength 7, stamina 6 |
| 3759 Insulated Sage Gloves | 2 | 33 / 26 | 65 / 60 | 30s 40c | intellect 7, stamina 8 |
| 3760 Band of the Undercity | 2 | 32 / 19 | 65 / 60 | 30s 0c | spirit 7, stamina 4 |
| 3761 Deadskull Shield | 2 | 32 / 19 | 65 / 60 | 82s 67c | strength 1, stamina 8 |
| 3763 Lunar Buckler | 2 | 40 / 30 | 65 / 60 | 70s 55c | strength 3, spirit 9 |
| 3764 Mantis Boots | 2 | 40 / 29 | 65 / 60 | 54s 52c | intellect 5, spirit 12, spellPower 3 |
| 3765 Brigand's Pauldrons | 2 | 40 / 29 | 65 / 60 | 54s 52c | strength 8, stamina 8 |
| 3822 Runic Darkblade | 2 | 32 / 19 | 65 / 60 | 1g 62s 3c |  |
| 3985 Monogrammed Sash | 2 | 40 / 35 | 65 / 60 | 0c | intellect 12, stamina 5 |
| 4035 Silver-thread Robe | 2 | 31 / 26 | 65 / 60 | 49s 73c | intellect 19, spirit 7 |
| 4036 Silver-thread Cuffs | 2 | 27 / 22 | 65 / 60 | 17s 4c | intellect 10, stamina 4 |
| 4037 Silver-thread Pants | 2 | 30 / 25 | 65 / 60 | 45s 53c | intellect 12, spirit 6, stamina 6 |
| 4038 Nightsky Robe | 2 | 37 / 32 | 65 / 60 | 89s 6c | intellect 9, spirit 9, stamina 9 |
| 4039 Nightsky Cowl | 2 | 35 / 30 | 65 / 60 | 55s 39c | intellect 17, spirit 7 |
| 4040 Nightsky Gloves | 2 | 34 / 29 | 65 / 60 | 33s 69c | intellect 7, stamina 8 |
| 4041 Aurora Cowl | 2 | 39 / 34 | 65 / 60 | 78s 75c | intellect 10, stamina 10 |
| 4042 Aurora Gloves | 2 | 39 / 34 | 65 / 60 | 52s 69c | intellect 9, spellPower 10 |
| 4043 Aurora Bracers | 2 | 38 / 33 | 65 / 60 | 48s 95c | intellect 12, stamina 3 |
| 4044 Aurora Pants | 2 | 40 / 35 | 65 / 60 | 1g 14s 61c | intellect 13, spirit 13 |
| 4045 Mistscape Bracers | 2 | 42 / 37 | 65 / 60 | 67s 8c | intellect 11, stamina 4 |
| 4046 Mistscape Pants | 2 | 45 / 40 | 65 / 60 | 1g 69s 60c | spirit 12, stamina 12 |
| 4047 Mistscape Boots | 2 | 43 / 38 | 65 / 60 | 99s 0c | intellect 2, spirit 4, stamina 11 |
| 4048 Emblazoned Hat | 2 | 31 / 26 | 65 / 60 | 44s 19c | intellect 7, spirit 7, stamina 8 |
| 4049 Emblazoned Bracers | 2 | 28 / 23 | 65 / 60 | 22s 22c | intellect 3, stamina 8 |
| 4050 Emblazoned Leggings | 2 | 31 / 26 | 65 / 60 | 59s 38c | spirit 9, stamina 10 |
| 4051 Emblazoned Boots | 2 | 30 / 25 | 65 / 60 | 41s 75c | agility 4, stamina 9 |
| 4052 Insignia Cap | 2 | 35 / 30 | 65 / 60 | 67s 49c | intellect 13, stamina 8 |
| 4054 Insignia Leggings | 2 | 35 / 30 | 65 / 60 | 90s 65c | agility 10, spirit 10 |
| 4055 Insignia Boots | 2 | 34 / 29 | 65 / 60 | 62s 4c | agility 9, stamina 4 |
| 4057 Insignia Chestguard | 2 | 36 / 31 | 65 / 60 | 1g 0s 82c | spirit 4, stamina 16 |
| 4058 Glyphed Breastplate | 2 | 41 / 36 | 65 / 60 | 1g 51s 42c | spirit 19, stamina 5 |
| 4059 Glyphed Bracers | 2 | 37 / 32 | 65 / 60 | 55s 85c | agility 7, stamina 4 |
| 4060 Glyphed Leggings | 2 | 40 / 35 | 65 / 60 | 1g 41s 22c | intellect 11, stamina 11 |
| 4061 Imperial Leather Bracers | 2 | 42 / 37 | 65 / 60 | 82s 66c | agility 8, stamina 4 |
| 4062 Imperial Leather Pants | 2 | 45 / 40 | 65 / 60 | 2g 8s 98c | spirit 12, stamina 12 |
| 4063 Imperial Leather Gloves | 2 | 43 / 38 | 65 / 60 | 89s 90c | agility 9, strength 9 |
| 4064 Emblazoned Buckler | 2 | 30 / 25 | 65 / 60 | 74s 69c | spirit 8, stamina 3 |
| 4065 Combat Shield | 2 | 36 / 31 | 65 / 60 | 1g 32s 79c | strength 7, stamina 2 |
| 4066 Insignia Buckler | 2 | 35 / 30 | 65 / 60 | 1g 21s 14c | spirit 8, stamina 4 |
| 4067 Glyphed Buckler | 2 | 39 / 34 | 65 / 60 | 1g 59s 55c | spirit 8, stamina 4 |
| 4068 Chief Brigadier Shield | 2 | 40 / 35 | 65 / 60 | 1g 72s 97c | stamina 9 |
| 4069 Blackforge Buckler | 2 | 47 / 42 | 65 / 60 | 1g 48s 76c | spirit 10, stamina 3 |
| 4070 Jouster's Crest | 2 | 41 / 36 | 65 / 60 | 1g 88s 19c | stamina 9 |
| 4071 Glimmering Mail Breastplate | 2 | 31 / 26 | 65 / 60 | 73s 48c | strength 4, stamina 14 |
| 4072 Glimmering Mail Gauntlets | 2 | 30 / 25 | 65 / 60 | 33s 52c | agility 4, strength 8 |
| 4073 Glimmering Mail Greaves | 2 | 31 / 26 | 65 / 60 | 55s 76c | strength 6, stamina 6 |
| 4074 Mail Combat Armor | 2 | 36 / 31 | 65 / 60 | 1g 19s 65c | strength 14, stamina 3 |
| 4075 Mail Combat Gauntlets | 2 | 34 / 29 | 65 / 60 | 49s 62c | agility 4, strength 8 |
| 4076 Mail Combat Boots | 2 | 35 / 30 | 65 / 60 | 82s 55c | strength 3, stamina 10 |
| 4077 Mail Combat Headguard | 2 | 35 / 30 | 65 / 60 | 82s 47c | spirit 10, stamina 10 |
| 4078 Chief Brigadier Coif | 2 | 39 / 34 | 65 / 60 | 1g 16s 82c | agility 10, stamina 11 |
| 4079 Chief Brigadier Leggings | 2 | 40 / 35 | 65 / 60 | 1g 68s 84c | strength 11, spirit 10 |
| 4080 Blackforge Cowl | 2 | 45 / 40 | 65 / 60 | 1g 86s 73c | intellect 7, spirit 7, stamina 12 |
| 4082 Blackforge Breastplate | 2 | 47 / 42 | 65 / 60 | 1g 46s 24c | agility 14, spirit 11 |
| 4083 Blackforge Gauntlets | 2 | 44 / 39 | 65 / 60 | 1g 8s 22c | agility 4, spirit 13 |
| 4084 Blackforge Leggings | 2 | 46 / 41 | 65 / 60 | 1g 26s 70c | agility 12, intellect 13 |
| 4086 Flash Rifle | 2 | 37 / 30 | 65 / 60 | 66s 63c |  |
| 4087 Trueshot Bow | 2 | 41 / 36 | 65 / 60 | 2g 18s 6c |  |
| 4088 Dreadblade | 2 | 47 / 42 | 65 / 60 | 1g 15s 77c |  |
| 4089 Ricochet Blunderbuss | 2 | 48 / 43 | 65 / 60 | 94s 13c |  |
| 4107 Tiger Hunter Gloves | 2 | 37 / 28 | 65 / 60 | 53s 42c | agility 8, strength 7 |
| 4108 Panther Hunter Leggings | 2 | 40 / 28 | 65 / 60 | 66s 63c | agility 10, stamina 11 |
| 4109 Excelsior Boots | 2 | 41 / 31 | 65 / 60 | 54s 52c | agility 9, strength 7 |
| 4112 Choker of the High Shaman | 2 | 44 / 33 | 65 / 60 | 54s 52c | intellect 6, spirit 9 |
| 4113 Medicine Blanket | 2 | 45 / 40 | 65 / 60 | 54s 52c | spirit 10, stamina 4 |
| 4114 Darktide Cape | 2 | 42 / 37 | 65 / 60 | 54s 52c | agility 6, stamina 7 |
| 4115 Grom'gol Buckler | 2 | 37 / 33 | 65 / 60 | 54s 52c | strength 2, spirit 7, stamina 3 |
| 4117 Scorching Sash | 2 | 44 / 38 | 65 / 60 | 54s 52c | spirit 9, spellPower 11 |
| 4118 Poobah's Nose Ring | 2 | 50 / 42 | 65 / 60 | 54s 52c | stamina 12 |
| 4119 Raptor Hunter Tunic | 2 | 43 / 28 | 65 / 60 | 89s 69c | agility 3, strength 4, stamina 16 |
| 4121 Gemmed Gloves | 2 | 35 / 31 | 65 / 60 | 34s 52c | intellect 7, spirit 6, spellPower 7 |
| 4123 Frost Metal Pauldrons | 2 | 37 / 30 | 65 / 60 | 54s 52c | stamina 12 |
| 4124 Cap of Harmony | 2 | 40 / 32 | 65 / 60 | 54s 52c | spirit 10, stamina 11 |
| 4125 Tranquil Orb | 2 | 43 / 30 | 65 / 60 | 54s 52c | spirit 8, stamina 4 |
| 4126 Guerrilla Cleaver | 2 | 34 / 30 | 65 / 60 | 66s 74c | agility 4, stamina 6 |
| 4127 Shrapnel Blaster | 2 | 40 / 30 | 65 / 60 | 84s 21c |  |
| 4128 Silver Spade | 2 | 41 / 30 | 65 / 60 | 84s 70c | spirit 20, stamina 5 |
| 4129 Collection Plate | 2 | 44 / 30 | 65 / 60 | 98s 52c | strength 2, stamina 9 |
| 4130 Smotts' Compass | 2 | 50 / 35 | 65 / 60 | 43s 43c | dodgeRating 12 |
| 4131 Belt of Corruption | 2 | 44 / 35 | 65 / 60 | 54s 52c | intellect 9, stamina 9 |
| 4132 Darkspear Armsplints | 2 | 37 / 30 | 65 / 60 | 54s 52c | strength 8, stamina 2 |
| 4133 Darkspear Cuffs | 2 | 37 / 30 | 65 / 60 | 44s 85c | intellect 10, stamina 4 |
| 4135 Bloodbone Band | 2 | 35 / 30 | 65 / 60 | 22s 60c | spirit 2, stamina 8 |
| 4136 Darkspear Boots | 2 | 42 / 30 | 65 / 60 | 62s 81c | strength 9, spirit 8 |
| 4137 Darkspear Shoes | 2 | 42 / 30 | 65 / 60 | 54s 52c | intellect 4, spirit 4, stamina 10 |
| 4138 Blackwater Tunic | 2 | 45 / 37 | 65 / 60 | 75s 65c | strength 7, spirit 15 |
| 4139 Junglewalker Sandals | 2 | 37 / 30 | 65 / 60 | 54s 52c | intellect 6, spirit 2, stamina 9 |
| 4140 Palm Frond Mantle | 2 | 34 / 30 | 65 / 60 | 46s 88c | intellect 11, spirit 9 |
| 4303 Cranial Thumper | 2 | 12 / 7 | 65 / 60 | 9s 96c | strength 8 |
| 4430 Ethereal Talisman | 2 | 43 / 34 | 65 / 60 | 54s 52c | agility 4, strength 5, stamina 6 |
| 4434 Scarecrow Trousers | 2 | 20 / 15 | 65 / 60 | 14s 31c | spirit 19 |
| 4436 Jewel-encrusted Sash | 2 | 21 / 16 | 65 / 60 | 8s 29c | intellect 11, stamina 5 |
| 4437 Channeler's Staff | 2 | 20 / 15 | 65 / 60 | 46s 40c | intellect 24 |
| 4439 Bruiser Club | 2 | 22 / 17 | 65 / 60 | 44s 72c | strength 5, stamina 5 |
| 4443 Grim Pauldrons | 2 | 36 / 27 | 65 / 60 | 54s 52c | strength 8, spirit 8 |
| 4444 Black Husk Shield | 2 | 24 / 19 | 65 / 60 | 37s 25c | spirit 4, stamina 3 |
| 4445 Flesh Carver | 2 | 23 / 18 | 65 / 60 | 51s 71c | agility 5, stamina 5 |
| 4447 Cloak of Night | 2 | 26 / 21 | 65 / 60 | 22s 55c | agility 9 |
| 4448 Husk of Naraxis | 2 | 27 / 22 | 65 / 60 | 49s 80c | strength 7, stamina 10 |
| 4449 Naraxis' Fang | 2 | 27 / 22 | 65 / 60 | 83s 31c |  |
| 4462 Cloak of Rot | 2 | 31 / 26 | 65 / 60 | 35s 63c | intellect 22, stamina -16 |
| 4463 Beaded Raptor Collar | 2 | 31 / 26 | 65 / 60 | 23s 85c | stamina 7, spellPower 8 |
| 4464 Trouncing Boots | 2 | 32 / 27 | 65 / 60 | 59s 51c | agility 6, strength 6 |
| 4465 Felstrom's Gauntlets | 2 | 32 / 27 | 65 / 60 | 39s 65c | strength 9, stamina 3 |
| 4474 Ravenwood Bow | 2 | 32 / 27 | 65 / 60 | 1g 5s 19c |  |
| 4476 Beastwalker Robe | 2 | 34 / 29 | 65 / 60 | 68s 36c | spirit 9, stamina 9, spellPower 6 |
| 4477 Nefarious Buckler | 2 | 34 / 29 | 65 / 60 | 1g 9s 77c | strength 3, stamina 6 |
| 4478 Iridescent Scale Leggings | 2 | 45 / 40 | 65 / 60 | 68s 5c |  |
| 4504 Dwarven Guard Cloak | 2 | 31 / 28 | 65 / 60 | 36s 88c | agility 2, stamina 9 |
| 4505 Swampland Trousers | 2 | 31 / 28 | 65 / 60 | 49s 36c | intellect 5, stamina 14 |
| 4509 Seawolf Gloves | 2 | 40 / 35 | 65 / 60 | 54s 52c | agility 3, strength 11 |
| 4511 Black Water Hammer | 2 | 40 / 35 | 65 / 60 | 91s 0c | strength 8 |
| 4534 Steel-clasped Bracers | 2 | 29 / 16 | 65 / 60 | 29s 35c | spirit 2, stamina 9 |
| 4535 Ironforge Memorial Ring | 2 | 31 / 25 | 65 / 60 | 17s 65c | spirit 5, stamina 6 |
| 4543 White Drakeskin Cap | 2 | 40 / 35 | 65 / 60 | 54s 52c | intellect 12, spirit 12 |
| 4545 Radiant Silver Bracers | 2 | 40 / 35 | 65 / 60 | 54s 52c | intellect 11, stamina 4 |
| 4547 Gnomish Zapper | 2 | 40 / 35 | 65 / 60 | 67s 26c |  |
| 4548 Servomechanic Sledgehammer | 2 | 41 / 35 | 65 / 60 | 60s 30c | expertiseRating 20 |
| 4549 Seafire Band | 2 | 46 / 35 | 65 / 60 | 41s 85c | agility 2, strength 2, stamina 10 |
| 4550 Coldwater Ring | 2 | 46 / 35 | 65 / 60 | 41s 85c | intellect 4, spirit 11 |
| 4561 Scalping Tomahawk | 2 | 11 / 6 | 65 / 60 | 7s 73c |  |
| 4562 Severing Axe | 2 | 10 / 5 | 65 / 60 | 7s 46c |  |
| 4564 Spiked Club | 2 | 13 / 8 | 65 / 60 | 15s 27c |  |
| 4566 Sturdy Quarterstaff | 2 | 13 / 5 | 65 / 60 | 15s 79c |  |
| 4567 Merc Sword | 2 | 16 / 11 | 65 / 60 | 26s 24c |  |
| 4568 Grunt Axe | 2 | 21 / 16 | 65 / 60 | 42s 38c |  |
| 4569 Staunch Hammer | 2 | 14 / 9 | 65 / 60 | 15s 32c |  |
| 4570 Birchwood Maul | 2 | 15 / 10 | 65 / 60 | 23s 6c |  |
| 4571 War Knife | 2 | 17 / 12 | 65 / 60 | 24s 49c |  |
| 4575 Medicine Staff | 2 | 19 / 14 | 65 / 60 | 37s 18c | spellPower 17 |
| 4576 Light Bow | 2 | 21 / 16 | 65 / 60 | 29s 61c | stamina 2, attackPower 6 |
| 4577 Compact Shotgun | 2 | 13 / 8 | 65 / 60 | 8s 93c | agility 5 |
| 4614 Pendant of Myzrael | 2 | 35 / 30 | 65 / 60 | 0c | spirit 7, stamina 5 |
| 4643 Grimsteel Cape | 2 | 33 / 25 | 65 / 60 | 45s 61c | agility 3, stamina 8 |
| 4652 Salbac Shield | 2 | 45 / 35 | 65 / 60 | 81s 87c | strength 9, spirit 3 |
| 4653 Ironheel Boots | 2 | 45 / 35 | 65 / 60 | 58s 4c | strength 10, stamina 9 |
| 4661 Bright Mantle | 2 | 26 / 21 | 65 / 60 | 23s 23c | intellect 11, spirit 9 |
| 4676 Skeletal Gauntlets | 2 | 17 / 12 | 65 / 60 | 6s 95c | strength 10 |
| 4695 Burnished Cloak | 2 | 18 / 13 | 65 / 60 | 8s 18c | stamina 9 |
| 4697 Burnished Girdle | 2 | 20 / 15 | 65 / 60 | 10s 90c | strength 8, stamina 4 |
| 4699 Seer's Belt | 2 | 18 / 13 | 65 / 60 | 5s 53c | intellect 16 |
| 4701 Inscribed Cloak | 2 | 16 / 11 | 65 / 60 | 6s 32c | stamina 9 |
| 4705 Lambent Scale Pauldrons | 2 | 27 / 22 | 65 / 60 | 36s 25c | strength 7, stamina 7 |
| 4706 Lambent Scale Cloak | 2 | 33 / 30 | 65 / 60 | 17s 19c | strength 7, spirit 4 |
| 4707 Lambent Scale Girdle | 2 | 26 / 21 | 65 / 60 | 22s 4c | strength 7, stamina 5 |
| 4708 Bright Belt | 2 | 24 / 19 | 65 / 60 | 11s 55c | intellect 8, stamina 8 |
| 4709 Forest Leather Mantle | 2 | 25 / 20 | 65 / 60 | 24s 57c | spirit 8, stamina 8 |
| 4710 Forest Cloak | 2 | 22 / 17 | 65 / 60 | 14s 5c | intellect 5, stamina 7 |
| 4711 Glimmering Cloak | 2 | 28 / 23 | 65 / 60 | 27s 81c | spirit 9, stamina 4 |
| 4712 Glimmering Mail Girdle | 2 | 29 / 24 | 65 / 60 | 30s 71c | strength 9, stamina 3 |
| 4713 Silver-thread Cloak | 2 | 26 / 21 | 65 / 60 | 23s 15c | intellect 10, spirit 5 |
| 4714 Silver-thread Sash | 2 | 27 / 22 | 65 / 60 | 17s 4c | intellect 9, stamina 7 |
| 4715 Emblazoned Cloak | 2 | 27 / 22 | 65 / 60 | 25s 66c | spirit 3, stamina 8 |
| 4716 Combat Cloak | 2 | 32 / 27 | 65 / 60 | 41s 47c | spirit 3, stamina 9 |
| 4717 Mail Combat Belt | 2 | 34 / 29 | 65 / 60 | 50s 36c | strength 7, stamina 6 |
| 4718 Nightsky Mantle | 2 | 35 / 30 | 65 / 60 | 55s 60c | intellect 13, spirit 8 |
| 4719 Nightsky Cloak | 2 | 32 / 27 | 65 / 60 | 41s 92c | spirit 10, stamina 3 |
| 4720 Nightsky Sash | 2 | 33 / 28 | 65 / 60 | 30s 85c | intellect 12, stamina 5 |
| 4721 Insignia Mantle | 2 | 35 / 30 | 65 / 60 | 70s 24c | agility 8, spirit 8 |
| 4722 Insignia Cloak | 2 | 32 / 27 | 65 / 60 | 42s 37c | spirit 10, stamina 3 |
| 4723 Humbert's Pants | 2 | 29 / 24 | 65 / 60 | 42s 59c | spirit 10, stamina 10 |
| 4724 Humbert's Helm | 2 | 30 / 25 | 65 / 60 | 44s 8c | agility 8, stamina 9 |
| 4725 Chief Brigadier Pauldrons | 2 | 40 / 35 | 65 / 60 | 1g 18s 41c | strength 8, spirit 8 |
| 4726 Chief Brigadier Cloak | 2 | 36 / 31 | 65 / 60 | 58s 52c | agility 3, stamina 8 |
| 4727 Chief Brigadier Girdle | 2 | 38 / 33 | 65 / 60 | 69s 78c | strength 10, stamina 3 |
| 4729 Aurora Mantle | 2 | 39 / 34 | 65 / 60 | 75s 92c | spirit 9, stamina 9 |
| 4731 Glyphed Epaulets | 2 | 39 / 34 | 65 / 60 | 95s 61c | strength 8, spirit 8 |
| 4732 Glyphed Cloak | 2 | 37 / 32 | 65 / 60 | 65s 81c | intellect 11, stamina 3 |
| 4733 Blackforge Pauldrons | 2 | 46 / 41 | 65 / 60 | 99s 47c | intellect 11, spirit 11 |
| 4734 Mistscape Mantle | 2 | 43 / 38 | 65 / 60 | 1g 5s 21c | intellect 15, spirit 6 |
| 4735 Mistscape Cloak | 2 | 41 / 36 | 65 / 60 | 90s 53c | spirit 10, stamina 4 |
| 4736 Mistscape Sash | 2 | 42 / 37 | 65 / 60 | 65s 41c | intellect 14, stamina 5 |
| 4737 Imperial Leather Spaulders | 2 | 44 / 39 | 65 / 60 | 1g 43s 58c | strength 9, spirit 9 |
| 4738 Imperial Leather Belt | 2 | 42 / 37 | 65 / 60 | 82s 36c | strength 11, stamina 4 |
| 4741 Stromgarde Cavalry Leggings | 2 | 37 / 30 | 65 / 60 | 56s 73c | agility 2, strength 9, stamina 7 |
| 4744 Arcane Runed Bracers | 2 | 39 / 29 | 65 / 60 | 49s 67c | intellect 14, stamina 2 |
| 4745 War Rider Bracers | 2 | 40 / 29 | 65 / 60 | 54s 52c | agility 3, stamina 8 |
| 4746 Doomsayer's Robe | 2 | 40 / 30 | 65 / 60 | 54s 52c | spirit 31, stamina -16 |
| 4785 Brimstone Belt | 2 | 24 / 19 | 65 / 60 | 11s 73c | intellect 10, stamina 6 |
| 4789 Stable Boots | 2 | 18 / 10 | 65 / 60 | 5s 0c | stamina 11 |
| 4810 Boulder Pads | 2 | 37 / 32 | 65 / 60 | 83s 80c | strength 8, spirit 7 |
| 4909 Kodo Hunter's Leggings | 2 | 15 / 10 | 65 / 60 | 9s 23c | agility 14 |
| 4939 Steady Bastard Sword | 2 | 11 / 4 | 65 / 60 | 9s 89c | agility 16 |
| 4947 Jagged Dagger | 2 | 11 / 4 | 65 / 60 | 8s 14c | strength 8 |
| 4948 Stinging Mace | 2 | 11 / 4 | 65 / 60 | 8s 17c | strength 8 |
| 4949 Orcish Cleaver | 2 | 21 / 16 | 65 / 60 | 42s 67c | strength 8 |
| 4964 Goblin Smasher | 2 | 12 / 5 | 65 / 60 | 12s 58c | strength 15 |
| 4971 Skorn's Hammer | 2 | 12 / 6 | 65 / 60 | 9s 60c | strength 8 |
| 4974 Compact Fighting Knife | 2 | 12 / 5 | 65 / 60 | 9s 70c | agility 8 |
| 4976 Mistspray Kilt | 2 | 40 / 30 | 65 / 60 | 57s 25c | spirit 20 |
| 4977 Sword of Hammerfall | 2 | 41 / 30 | 65 / 60 | 1g 24s 7c | strength 5, stamina 6 |
| 4978 Ryedol's Hammer | 2 | 36 / 35 | 65 / 60 | 64s 50c | strength 8 |
| 4979 Enchanted Stonecloth Bracers | 2 | 42 / 35 | 65 / 60 | 54s 52c | intellect 10, stamina 5 |
| 4980 Prospector Gloves | 2 | 37 / 30 | 65 / 60 | 54s 52c | agility 8, intellect 7 |
| 4983 Rock Pulverizer | 2 | 42 / 30 | 65 / 60 | 54s 52c | attackPower 34 |
| 4987 Dwarf Captain's Sword | 2 | 45 / 35 | 65 / 60 | 54s 52c | stamina 9 |
| 4998 Blood Ring | 2 | 24 / 19 | 65 / 60 | 16s 75c | stamina 8 |
| 4999 Azora's Will | 2 | 27 / 22 | 65 / 60 | 21s 5c | intellect 12 |
| 5000 Coral Band | 2 | 26 / 21 | 65 / 60 | 19s 25c | intellect 12 |
| 5001 Heart Ring | 2 | 27 / 22 | 65 / 60 | 20s 78c | stamina 8 |
| 5002 Glowing Green Talisman | 2 | 30 / 25 | 65 / 60 | 30s 70c | spirit 11, stamina 2 |
| 5003 Crystal Starfire Medallion | 2 | 31 / 26 | 65 / 60 | 34s 28c | intellect 5, spirit 4, stamina 5 |
| 5007 Band of Thorns | 2 | 31 / 26 | 65 / 60 | 32s 65c | spirit 11 |
| 5009 Mindbender Loop | 2 | 36 / 31 | 65 / 60 | 33s 93c | intellect 11, spirit 3 |
| 5011 Welken Ring | 2 | 40 / 35 | 65 / 60 | 38s 25c | intellect 6, spirit 8 |
| 5016 Artisan's Trousers | 2 | 35 / 30 | 65 / 60 | 54s 52c | spirit 11, spellPower 13 |
| 5028 Lord Sakrasis' Scepter | 2 | 47 / 42 | 65 / 60 | 55s 38c | intellect 6, spirit 8 |
| 5029 Talisman of the Naga Lord | 2 | 47 / 42 | 65 / 60 | 54s 52c | strength 2, stamina 10 |
| 5069 Fire Wand | 2 | 12 / 7 | 65 / 60 | 7s 33c |  |
| 5071 Shadow Wand | 2 | 14 / 9 | 65 / 60 | 11s 8c |  |
| 5079 Cold Basilisk Eye | 2 | 40 / 35 | 65 / 60 | 92s 85c |  |
| 5180 Necklace of Harmony | 2 | 34 / 29 | 65 / 60 | 55s 55c | spirit 11 |
| 5181 Vibrant Silk Cape | 2 | 33 / 28 | 65 / 60 | 44s 46c | intellect 2, spirit 13 |
| 5182 Shiver Blade | 2 | 20 / 15 | 65 / 60 | 44s 25c |  |
| 5207 Opaque Wand | 2 | 20 / 15 | 65 / 60 | 27s 3c |  |
| 5212 Blazing Wand | 2 | 17 / 12 | 65 / 60 | 16s 81c |  |
| 5213 Scorching Wand | 2 | 35 / 30 | 65 / 60 | 1g 30s 47c |  |
| 5214 Wand of Eventide | 2 | 32 / 27 | 65 / 60 | 98s 39c |  |
| 5215 Ember Wand | 2 | 41 / 36 | 65 / 60 | 2g 16s 41c |  |
| 5216 Umbral Wand | 2 | 45 / 40 | 65 / 60 | 2g 95s 55c |  |
| 5240 Torchlight Wand | 2 | 21 / 15 | 65 / 60 | 31s 11c |  |
| 5241 Dwarven Flamestick | 2 | 18 / 13 | 65 / 60 | 20s 53c |  |
| 5242 Cinder Wand | 2 | 16 / 9 | 65 / 60 | 15s 58c |  |
| 5244 Consecrated Wand | 2 | 30 / 23 | 65 / 60 | 71s 92c |  |
| 5245 Summoner's Wand | 2 | 34 / 29 | 65 / 60 | 1g 27s 29c |  |
| 5246 Excavation Rod | 2 | 30 / 22 | 65 / 60 | 82s 52c |  |
| 5247 Rod of Sorrow | 2 | 39 / 29 | 65 / 60 | 90s 13c |  |
| 5248 Flash Wand | 2 | 37 / 30 | 65 / 60 | 71s 45c |  |
| 5249 Burning Sliver | 2 | 40 / 30 | 65 / 60 | 90s 32c |  |
| 5250 Charred Wand | 2 | 28 / 17 | 65 / 60 | 66s 17c |  |
| 5252 Wand of Decay | 2 | 21 / 16 | 65 / 60 | 29s 39c |  |
| 5253 Goblin Igniter | 2 | 40 / 30 | 65 / 60 | 82s 99c |  |
| 5256 Kovork's Rattle | 2 | 35 / 30 | 65 / 60 | 1g 80s 69c | agility 7, strength 3 |
| 5274 Rose Mantle | 2 | 27 / 20 | 65 / 60 | 25s 10c | intellect 10, spirit 10 |
| 5275 Binding Girdle | 2 | 15 / 9 | 65 / 60 | 4s 40c | intellect 16 |
| 5279 Harpy Skinner | 2 | 20 / 12 | 65 / 60 | 35s 93c | agility 8 |
| 5309 Privateer Musket | 2 | 20 / 1 | 65 / 60 | 25s 96c |  |
| 5310 Sea Dog Britches | 2 | 20 / 15 | 65 / 60 | 13s 90c | spirit 10, spellPower 13 |
| 5311 Buckled Boots | 2 | 21 / 16 | 65 / 60 | 15s 4c | intellect 5, spirit 2, stamina 9 |
| 5312 Riveted Gauntlets | 2 | 20 / 15 | 65 / 60 | 10s 50c | strength 9, stamina 2 |
| 5313 Totemic Clan Ring | 2 | 25 / 17 | 65 / 60 | 13s 0c | intellect 7, spirit 7 |
| 5314 Boar Hunter's Cape | 2 | 20 / 14 | 65 / 60 | 10s 58c | agility 9 |
| 5315 Timberland Armguards | 2 | 18 / 9 | 65 / 60 | 5s 35c | spirit 6, stamina 6 |
| 5316 Barkshell Tunic | 2 | 25 / 17 | 65 / 60 | 33s 89c | intellect 14, stamina 8 |
| 5317 Dry Moss Tunic | 2 | 25 / 17 | 65 / 60 | 34s 2c | agility 4, stamina 14 |
| 5318 Zhovur Axe | 2 | 20 / 12 | 65 / 60 | 44s 73c | stamina 16 |
| 5320 Padded Lamellar Boots | 2 | 16 / 1 | 65 / 60 | 9s 32c | strength 6, stamina 6 |
| 5321 Elegant Shortsword | 2 | 20 / 12 | 65 / 60 | 37s 12c | stamina 8 |
| 5322 Demolition Hammer | 2 | 26 / 17 | 65 / 60 | 1g 0s 41c | strength 15 |
| 5323 Everglow Lantern | 2 | 25 / 19 | 65 / 60 | 32s 65c | spirit 5 |
| 5324 Engineer's Hammer | 2 | 16 / 10 | 65 / 60 | 19s 41c | stamina 8 |
| 5325 Welding Shield | 2 | 16 / 10 | 65 / 60 | 12s 47c | stamina 8 |
| 5326 Flaring Baton | 2 | 18 / 13 | 65 / 60 | 19s 40c |  |
| 5327 Greasy Tinker's Pants | 2 | 18 / 13 | 65 / 60 | 12s 98c | agility 8, strength 8 |
| 5328 Cinched Belt | 2 | 15 / 9 | 65 / 60 | 5s 14c | strength 6, stamina 6 |
| 5337 Wayfaring Gloves | 2 | 16 / 1 | 65 / 60 | 4s 18c | spirit 14 |
| 5340 Cauldron Stirrer | 2 | 15 / 10 | 65 / 60 | 22s 99c | stamina 16 |
| 5341 Spore-covered Tunic | 2 | 15 / 9 | 65 / 60 | 9s 23c | spirit 18, stamina 4 |
| 5343 Barkeeper's Cloak | 2 | 18 / 1 | 65 / 60 | 7s 67c | stamina 9 |
| 5344 Pointed Axe | 2 | 14 / 9 | 65 / 60 | 14s 6c | agility 8 |
| 5345 Stonewood Hammer | 2 | 14 / 9 | 65 / 60 | 17s 65c | stamina 16 |
| 5346 Orcish Battle Bow | 2 | 14 / 9 | 65 / 60 | 10s 63c |  |
| 5420 Banshee Armor | 2 | 14 / 9 | 65 / 60 | 5s 69c | stamina 15 |
| 5459 Defender Axe | 2 | 13 / 4 | 65 / 60 | 11s 81c |  |
| 5587 Thornroot Club | 2 | 13 / 4 | 65 / 60 | 12s 81c | stamina 8 |
| 5604 Elven Wand | 2 | 13 / 7 | 65 / 60 | 9s 51c |  |
| 5608 Living Cowl | 2 | 40 / 35 | 65 / 60 | 86s 58c | spirit 10, stamina 11 |
| 5609 Steadfast Cinch | 2 | 22 / 10 | 65 / 60 | 5s 0c | strength 7, stamina 5 |
| 5610 Gustweald Cloak | 2 | 15 / 12 | 65 / 60 | 5s 20c | stamina 9 |
| 5611 Tear of Grief | 2 | 16 / 11 | 65 / 60 | 9s 5c | intellect 6, spirit -1 |
| 5613 Staff of the Purifier | 2 | 23 / 13 | 65 / 60 | 65s 89c | spirit 14 |
| 5614 Seraph's Strike | 2 | 31 / 13 | 65 / 60 | 1g 53s 68c | strength 5, spirit 18 |
| 5615 Woodsman Sword | 2 | 20 / 12 | 65 / 60 | 44s 42c | agility 6, stamina 14 |
| 5617 Vagabond Leggings | 2 | 13 / 7 | 65 / 60 | 6s 18c | agility 5, strength 11 |
| 5622 Clergy Ring | 2 | 22 / 13 | 65 / 60 | 11s 13c | spirit 9, stamina 3 |
| 5624 Circlet of the Order | 2 | 38 / 33 | 65 / 60 | 73s 18c | intellect 3, spirit 11, stamina 8 |
| 5626 Skullchipper | 2 | 20 / 15 | 65 / 60 | 42s 94c | strength 15, stamina 3 |
| 5627 Relic Blade | 2 | 20 / 15 | 65 / 60 | 34s 48c | stamina 8 |
| 5629 Hammerfist Gloves | 2 | 20 / 15 | 65 / 60 | 8s 69c | agility 6, strength 6 |
| 5630 Windfelt Gloves | 2 | 20 / 15 | 65 / 60 | 8s 72c | intellect 9, spirit 9 |
| 5742 Gemstone Dagger | 2 | 40 / 35 | 65 / 60 | 2g 69s 27c |  |
| 5743 Prismstone Ring | 2 | 40 / 35 | 65 / 60 | 36s 8c | intellect 13 |
| 5749 Scythe Axe | 2 | 23 / 18 | 65 / 60 | 66s 61c | agility 13, stamina 6 |
| 5750 Warchief's Girdle | 2 | 23 / 18 | 65 / 60 | 16s 5c | strength 9, stamina 3 |
| 5751 Webwing Cloak | 2 | 25 / 20 | 65 / 60 | 20s 56c | agility 9 |
| 5752 Wyvern Tailspike | 2 | 26 / 21 | 65 / 60 | 77s 74c |  |
| 5753 Ruffled Chaplet | 2 | 31 / 26 | 65 / 60 | 47s 12c | intellect 9, stamina 10 |
| 5754 Wolfpack Medallion | 2 | 31 / 26 | 65 / 60 | 50s 78c | agility 4, stamina 6 |
| 5755 Onyx Shredder Plate | 2 | 35 / 30 | 65 / 60 | 1g 3s 19c | spirit 12, stamina 10 |
| 5757 Hardwood Cudgel | 2 | 20 / 12 | 65 / 60 | 34s 9c | strength 5, stamina 5 |
| 5812 Robes of Antiquity | 2 | 25 / 20 | 65 / 60 | 28s 23c | intellect 5, spirit 19 |
| 5813 Emil's Brand | 2 | 32 / 24 | 65 / 60 | 1g 77s 20c | strength 14, stamina 4 |
| 5814 Snapbrook Armor | 2 | 30 / 20 | 65 / 60 | 58s 79c | strength 6, spirit 14 |
| 5817 Lunaris Bow | 2 | 30 / 25 | 65 / 60 | 80s 67c |  |
| 5818 Moonbeam Wand | 2 | 30 / 25 | 65 / 60 | 54s 52c |  |
| 5820 Faerie Mantle | 2 | 32 / 26 | 65 / 60 | 40s 58c | intellect 10, spirit 10 |
| 5944 Greaves of the People's Militia | 2 | 15 / 10 | 65 / 60 | 8s 28c | stamina 11 |
| 5969 Regent's Cloak | 2 | 23 / 18 | 65 / 60 | 15s 64c | spirit 12 |
| 5971 Feathered Cape | 2 | 26 / 21 | 65 / 60 | 22s 73c | agility 4, stamina 7 |
| 5975 Ruffian Belt | 2 | 23 / 18 | 65 / 60 | 13s 32c | strength 10 |
| 6084 Stormwind Guard Leggings | 2 | 13 / 5 | 65 / 60 | 7s 28c | strength 13 |
| 6085 Footman Tunic | 2 | 13 / 5 | 65 / 60 | 6s 9c | agility 5, stamina 14 |
| 6092 Black Whelp Boots | 2 | 18 / 14 | 65 / 60 | 10s 53c | stamina 11 |
| 6093 Orc Crusher | 2 | 27 / 18 | 65 / 60 | 1g 10s 46c | strength 12, stamina 6 |
| 6094 Piercing Axe | 2 | 18 / 14 | 65 / 60 | 31s 97c | agility 16 |
| 6095 Wandering Boots | 2 | 24 / 20 | 65 / 60 | 17s 20c | intellect 8, stamina 8 |
| 6186 Trogg Slicer | 2 | 18 / 13 | 65 / 60 | 34s 33c | spirit 21 |
| 6187 Dwarven Defender | 2 | 17 / 10 | 65 / 60 | 15s 34c | stamina 8 |
| 6188 Mud Stompers | 2 | 15 / 10 | 65 / 60 | 7s 63c | stamina 11 |
| 6191 Kimbra Boots | 2 | 23 / 9 | 65 / 60 | 15s 40c | spirit 6, spellPower 11 |
| 6194 Barreling Reaper | 2 | 32 / 23 | 65 / 60 | 1g 10s 22c | stamina 9 |
| 6195 Wax-polished Armor | 2 | 15 / 10 | 65 / 60 | 10s 40c | strength 7, stamina 10 |
| 6197 Loch Croc Hide Vest | 2 | 22 / 17 | 65 / 60 | 23s 23c | stamina 15 |
| 6198 Jurassic Wristguards | 2 | 30 / 25 | 65 / 60 | 27s 83c | agility 7, strength 3 |
| 6199 Black Widow Band | 2 | 24 / 19 | 65 / 60 | 13s 0c | intellect 20, stamina -14 |
| 6200 Garneg's War Belt | 2 | 29 / 24 | 65 / 60 | 30s 59c | strength 9, stamina 3 |
| 6204 Tribal Worg Helm | 2 | 32 / 27 | 65 / 60 | 51s 64c | agility 8, intellect 7, spirit 7 |
| 6215 Balanced Fighting Stick | 2 | 11 / 5 | 65 / 60 | 15s 5c | agility 10, stamina 10 |
| 6223 Crest of Darkshire | 2 | 35 / 20 | 65 / 60 | 1g 19s 94c | strength 2, stamina 8 |
| 6266 Disciple's Vest | 2 | 13 / 8 | 65 / 60 | 5s 14c |  |
| 6267 Disciple's Pants | 2 | 12 / 7 | 65 / 60 | 3s 74c |  |
| 6268 Pioneer Tunic | 2 | 13 / 8 | 65 / 60 | 5s 86c |  |
| 6269 Pioneer Trousers | 2 | 12 / 7 | 65 / 60 | 4s 84c |  |
| 6282 Sacred Burial Trousers | 2 | 32 / 19 | 65 / 60 | 56s 10c | intellect 7, spirit 13, spellPower 6 |
| 6315 Steelarrow Crossbow | 2 | 27 / 22 | 65 / 60 | 63s 67c |  |
| 6333 Spikelash Dagger | 2 | 22 / 17 | 65 / 60 | 48s 23c | agility 5, stamina 5 |
| 6335 Grizzled Boots | 2 | 29 / 16 | 65 / 60 | 39s 53c | strength 3, stamina 10 |
| 6336 Infantry Tunic | 2 | 13 / 8 | 65 / 60 | 7s 64c |  |
| 6337 Infantry Leggings | 2 | 12 / 7 | 65 / 60 | 6s 13c |  |
| 6378 Seer's Cape | 2 | 17 / 10 | 65 / 60 | 5s 0c | hasteRating 6, spellPower 6 |
| 6379 Inscribed Leather Belt | 2 | 17 / 10 | 65 / 60 | 5s 0c | intellect 8, stamina 8 |
| 6380 Inscribed Buckler | 2 | 18 / 13 | 65 / 60 | 16s 36c | intellect 7, spirit 7 |
| 6381 Bright Cloak | 2 | 23 / 18 | 65 / 60 | 15s 64c | spirit 8, stamina 5 |
| 6382 Forest Leather Belt | 2 | 23 / 18 | 65 / 60 | 13s 8c | strength 6, stamina 6 |
| 6383 Forest Buckler | 2 | 24 / 19 | 65 / 60 | 37s 98c | intellect 8, stamina 4 |
| 6386 Glimmering Mail Legguards | 2 | 30 / 25 | 65 / 60 | 67s 32c | agility 8, strength 9 |
| 6387 Glimmering Mail Bracers | 2 | 29 / 24 | 65 / 60 | 30s 71c | agility 3, stamina 8 |
| 6388 Glimmering Mail Pauldrons | 2 | 30 / 25 | 65 / 60 | 51s 9c | strength 8, spirit 7 |
| 6389 Glimmering Mail Coif | 2 | 31 / 26 | 65 / 60 | 56s 15c | agility 6, spirit 6, stamina 7 |
| 6393 Silver-thread Gloves | 2 | 28 / 23 | 65 / 60 | 19s 2c | intellect 9, spirit 9 |
| 6394 Silver-thread Boots | 2 | 27 / 22 | 65 / 60 | 26s 3c | intellect 9, stamina 7 |
| 6395 Silver-thread Amice | 2 | 29 / 24 | 65 / 60 | 31s 61c | intellect 15, stamina 4 |
| 6396 Emblazoned Chestpiece | 2 | 32 / 27 | 65 / 60 | 70s 37c | agility 8, spirit 7, stamina 7 |
| 6397 Emblazoned Gloves | 2 | 29 / 24 | 65 / 60 | 24s 65c | agility 6, stamina 7 |
| 6398 Emblazoned Belt | 2 | 29 / 24 | 65 / 60 | 24s 75c | strength 8, stamina 4 |
| 6399 Emblazoned Shoulders | 2 | 30 / 25 | 65 / 60 | 40s 99c | intellect 14, spirit 6 |
| 6400 Glimmering Shield | 2 | 31 / 26 | 65 / 60 | 77s 23c | strength 5, stamina 4 |
| 6402 Mail Combat Leggings | 2 | 36 / 31 | 65 / 60 | 1g 17s 49c | strength 9, spirit 9 |
| 6403 Mail Combat Armguards | 2 | 33 / 28 | 65 / 60 | 44s 30c | agility 3, stamina 8 |
| 6404 Mail Combat Spaulders | 2 | 35 / 30 | 65 / 60 | 81s 6c | strength 8, spirit 8 |
| 6405 Nightsky Trousers | 2 | 36 / 31 | 65 / 60 | 79s 20c | spirit 12, stamina 6, spellPower 7 |
| 6406 Nightsky Boots | 2 | 34 / 29 | 65 / 60 | 49s 27c | intellect 5, stamina 10 |
| 6407 Nightsky Wristbands | 2 | 33 / 28 | 65 / 60 | 29s 97c | intellect 10, spirit 5 |
| 6408 Insignia Gloves | 2 | 34 / 29 | 65 / 60 | 41s 36c | agility 6, strength 7 |
| 6409 Insignia Belt | 2 | 34 / 29 | 65 / 60 | 41s 51c | intellect 7, stamina 8 |
| 6410 Insignia Bracers | 2 | 33 / 28 | 65 / 60 | 37s 88c | agility 8, stamina 3 |
| 6411 Chief Brigadier Armor | 2 | 41 / 36 | 65 / 60 | 1g 81s 72c | spirit 4, stamina 16 |
| 6412 Chief Brigadier Boots | 2 | 39 / 34 | 65 / 60 | 1g 17s 79c | strength 8, stamina 8 |
| 6413 Chief Brigadier Bracers | 2 | 37 / 32 | 65 / 60 | 62s 44c | strength 3, stamina 8 |
| 6415 Aurora Robe | 2 | 41 / 36 | 65 / 60 | 1g 14s 13c | spirit 19, stamina 5 |
| 6416 Aurora Boots | 2 | 38 / 33 | 65 / 60 | 68s 21c | spirit 13, stamina 4 |
| 6417 Aurora Cloak | 2 | 37 / 32 | 65 / 60 | 63s 40c | spirit 11, stamina 3 |
| 6418 Aurora Sash | 2 | 37 / 32 | 65 / 60 | 42s 43c | intellect 15, stamina 3 |
| 6419 Glyphed Mitts | 2 | 38 / 33 | 65 / 60 | 57s 49c | agility 7, strength 8 |
| 6420 Glyphed Boots | 2 | 39 / 34 | 65 / 60 | 93s 50c | agility 10, stamina 4 |
| 6421 Glyphed Belt | 2 | 38 / 33 | 65 / 60 | 57s 93c | agility 6, spirit 5, stamina 6 |
| 6422 Glyphed Helm | 2 | 39 / 34 | 65 / 60 | 94s 20c | agility 8, intellect 8, spirit 8 |
| 6423 Blackforge Greaves | 2 | 45 / 40 | 65 / 60 | 1g 80s 84c | agility 10, strength 9 |
| 6424 Blackforge Cape | 2 | 42 / 37 | 65 / 60 | 95s 64c | intellect 11, spirit 5 |
| 6425 Blackforge Girdle | 2 | 44 / 39 | 65 / 60 | 1g 11s 97c | agility 9, stamina 9 |
| 6426 Blackforge Bracers | 2 | 43 / 38 | 65 / 60 | 1g 4s 6c | spirit 3, stamina 9 |
| 6427 Mistscape Robe | 2 | 46 / 41 | 65 / 60 | 87s 71c | spirit 21, stamina 4 |
| 6428 Mistscape Gloves | 2 | 43 / 38 | 65 / 60 | 69s 88c | intellect 10, stamina 4, spellPower 6 |
| 6429 Mistscape Wizard Hat | 2 | 44 / 39 | 65 / 60 | 1g 13s 62c | intellect 12, spirit 8, stamina 5 |
| 6430 Imperial Leather Breastplate | 2 | 46 / 41 | 65 / 60 | 1g 13s 74c | intellect 7, stamina 16 |
| 6431 Imperial Leather Boots | 2 | 43 / 38 | 65 / 60 | 1g 35s 91c | agility 11, strength 5 |
| 6432 Imperial Cloak | 2 | 41 / 36 | 65 / 60 | 93s 55c | agility 8, stamina 3 |
| 6433 Imperial Leather Helm | 2 | 43 / 38 | 65 / 60 | 1g 23s 84c | intellect 12, spirit 12 |
| 6477 Grassland Sash | 2 | 20 / 14 | 65 / 60 | 6s 87c | intellect 8, stamina 8 |
| 6480 Slick Deviate Leggings | 2 | 20 / 13 | 65 / 60 | 17s 84c | agility 9, stamina 9 |
| 6481 Dagmire Gauntlets | 2 | 23 / 15 | 65 / 60 | 16s 5c | agility 3, strength 9 |
| 6482 Firewalker Boots | 2 | 24 / 21 | 65 / 60 | 18s 21c | intellect 2, spirit 12, spellPower 5 |
| 6502 Violet Scale Armor | 2 | 22 / 17 | 65 / 60 | 28s 51c | spirit 3, stamina 16 |
| 6503 Harlequin Robes | 2 | 22 / 17 | 65 / 60 | 19s 8c | intellect 5, spirit 19 |
| 6511 Journeyman's Robe | 2 | 11 / 6 | 65 / 60 | 3s 5c | intellect 22 |
| 6512 Disciple's Robe | 2 | 13 / 8 | 65 / 60 | 4s 78c |  |
| 6527 Ancestral Robe | 2 | 13 / 8 | 65 / 60 | 4s 69c | intellect 15, stamina 8 |
| 6528 Spellbinder Robe | 2 | 17 / 12 | 65 / 60 | 8s 97c | intellect 8, spirit 16 |
| 6531 Barbaric Cloth Robe | 2 | 18 / 13 | 65 / 60 | 10s 43c | intellect 7, stamina 13 |
| 6536 Willow Vest | 2 | 19 / 14 | 65 / 60 | 12s 22c |  |
| 6537 Willow Boots | 2 | 15 / 10 | 65 / 60 | 5s 26c |  |
| 6538 Willow Robe | 2 | 19 / 14 | 65 / 60 | 12s 31c |  |
| 6539 Willow Belt | 2 | 16 / 11 | 65 / 60 | 4s 6c |  |
| 6540 Willow Pants | 2 | 18 / 13 | 65 / 60 | 10s 79c |  |
| 6541 Willow Gloves | 2 | 16 / 11 | 65 / 60 | 4s 9c |  |
| 6542 Willow Cape | 2 | 15 / 10 | 65 / 60 | 5s 50c |  |
| 6543 Willow Bracers | 2 | 15 / 10 | 65 / 60 | 3s 68c |  |
| 6545 Soldier's Armor | 2 | 18 / 13 | 65 / 60 | 16s 90c |  |
| 6546 Soldier's Leggings | 2 | 17 / 12 | 65 / 60 | 13s 34c |  |
| 6547 Soldier's Gauntlets | 2 | 17 / 12 | 65 / 60 | 6s 70c |  |
| 6548 Soldier's Girdle | 2 | 16 / 11 | 65 / 60 | 5s 85c |  |
| 6550 Soldier's Wristguards | 2 | 15 / 10 | 65 / 60 | 5s 12c |  |
| 6551 Soldier's Boots | 2 | 17 / 12 | 65 / 60 | 10s 25c |  |
| 6552 Bard's Tunic | 2 | 19 / 14 | 65 / 60 | 15s 5c |  |
| 6553 Bard's Trousers | 2 | 18 / 13 | 65 / 60 | 13s 13c |  |
| 6554 Bard's Gloves | 2 | 17 / 12 | 65 / 60 | 5s 73c |  |
| 6556 Bard's Bracers | 2 | 15 / 10 | 65 / 60 | 4s 37c |  |
| 6557 Bard's Boots | 2 | 16 / 11 | 65 / 60 | 7s 56c |  |
| 6558 Bard's Belt | 2 | 15 / 10 | 65 / 60 | 4s 52c |  |
| 6559 Bard's Buckler | 2 | 16 / 11 | 65 / 60 | 13s 34c |  |
| 6560 Soldier's Shield | 2 | 17 / 12 | 65 / 60 | 15s 40c |  |
| 6561 Seer's Padded Armor | 2 | 21 / 16 | 65 / 60 | 16s 90c | spirit 14, stamina 7 |
| 6562 Shimmering Boots | 2 | 21 / 16 | 65 / 60 | 12s 72c |  |
| 6563 Shimmering Bracers | 2 | 20 / 15 | 65 / 60 | 7s 40c |  |
| 6564 Shimmering Cloak | 2 | 21 / 16 | 65 / 60 | 12s 81c |  |
| 6565 Shimmering Gloves | 2 | 22 / 17 | 65 / 60 | 9s 85c |  |
| 6567 Shimmering Armor | 2 | 25 / 20 | 65 / 60 | 25s 91c |  |
| 6568 Shimmering Trousers | 2 | 24 / 19 | 65 / 60 | 23s 2c |  |
| 6569 Shimmering Robe | 2 | 25 / 20 | 65 / 60 | 26s 12c |  |
| 6570 Shimmering Sash | 2 | 22 / 17 | 65 / 60 | 9s 8c |  |
| 6571 Scouting Buckler | 2 | 22 / 17 | 65 / 60 | 29s 18c |  |
| 6572 Defender Shield | 2 | 23 / 18 | 65 / 60 | 33s 10c |  |
| 6573 Defender Boots | 2 | 23 / 18 | 65 / 60 | 23s 46c |  |
| 6574 Defender Bracers | 2 | 22 / 17 | 65 / 60 | 14s 21c |  |
| 6575 Defender Cloak | 2 | 20 / 15 | 65 / 60 | 10s 78c |  |
| 6576 Defender Girdle | 2 | 22 / 17 | 65 / 60 | 14s 31c |  |
| 6577 Defender Gauntlets | 2 | 23 / 18 | 65 / 60 | 16s 23c |  |
| 6578 Defender Leggings | 2 | 23 / 18 | 65 / 60 | 32s 58c |  |
| 6580 Defender Tunic | 2 | 23 / 18 | 65 / 60 | 32s 81c |  |
| 6581 Scouting Belt | 2 | 21 / 16 | 65 / 60 | 10s 56c |  |
| 6582 Scouting Boots | 2 | 22 / 17 | 65 / 60 | 18s 28c |  |
| 6583 Scouting Bracers | 2 | 21 / 16 | 65 / 60 | 10s 63c |  |
| 6584 Scouting Tunic | 2 | 25 / 20 | 65 / 60 | 35s 41c |  |
| 6585 Scouting Cloak | 2 | 20 / 15 | 65 / 60 | 11s 17c |  |
| 6586 Scouting Gloves | 2 | 23 / 18 | 65 / 60 | 12s 63c |  |
| 6587 Scouting Trousers | 2 | 24 / 19 | 65 / 60 | 28s 66c |  |
| 6590 Battleforge Boots | 2 | 29 / 24 | 65 / 60 | 45s 77c |  |
| 6591 Battleforge Wristguards | 2 | 27 / 22 | 65 / 60 | 25s 20c |  |
| 6592 Battleforge Armor | 2 | 29 / 24 | 65 / 60 | 54s 52c |  |
| 6593 Battleforge Cloak | 2 | 26 / 21 | 65 / 60 | 23s 8c |  |
| 6594 Battleforge Girdle | 2 | 28 / 23 | 65 / 60 | 28s 3c |  |
| 6595 Battleforge Gauntlets | 2 | 28 / 23 | 65 / 60 | 28s 13c |  |
| 6596 Battleforge Legguards | 2 | 28 / 23 | 65 / 60 | 54s 52c |  |
| 6597 Battleforge Shoulderguards | 2 | 28 / 23 | 65 / 60 | 42s 69c |  |
| 6598 Dervish Buckler | 2 | 28 / 23 | 65 / 60 | 60s 66c |  |
| 6599 Battleforge Shield | 2 | 29 / 24 | 65 / 60 | 66s 97c |  |
| 6600 Dervish Belt | 2 | 27 / 22 | 65 / 60 | 21s 70c |  |
| 6601 Dervish Boots | 2 | 28 / 23 | 65 / 60 | 35s 93c |  |
| 6602 Dervish Bracers | 2 | 27 / 22 | 65 / 60 | 21s 85c |  |
| 6603 Dervish Tunic | 2 | 30 / 25 | 65 / 60 | 54s 52c |  |
| 6604 Dervish Cape | 2 | 26 / 21 | 65 / 60 | 24s 1c |  |
| 6605 Dervish Gloves | 2 | 28 / 23 | 65 / 60 | 24s 29c |  |
| 6607 Dervish Leggings | 2 | 30 / 25 | 65 / 60 | 54s 52c |  |
| 6608 Bright Armor | 2 | 27 / 22 | 65 / 60 | 33s 22c | intellect 17, spirit 8 |
| 6609 Sage's Cloth | 2 | 32 / 27 | 65 / 60 | 53s 70c |  |
| 6610 Sage's Robe | 2 | 32 / 27 | 65 / 60 | 53s 90c |  |
| 6611 Sage's Sash | 2 | 29 / 24 | 65 / 60 | 20s 32c |  |
| 6612 Sage's Boots | 2 | 28 / 23 | 65 / 60 | 27s 82c |  |
| 6613 Sage's Bracers | 2 | 28 / 23 | 65 / 60 | 18s 61c |  |
| 6614 Sage's Cloak | 2 | 28 / 23 | 65 / 60 | 28s 2c |  |
| 6615 Sage's Gloves | 2 | 29 / 24 | 65 / 60 | 20s 62c |  |
| 6616 Sage's Pants | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 6617 Sage's Mantle | 2 | 30 / 25 | 65 / 60 | 34s 28c |  |
| 6628 Raven's Claws | 2 | 22 / 17 | 65 / 60 | 9s 26c | intellect 6, stamina 9 |
| 6659 Scarab Trousers | 2 | 20 / 10 | 65 / 60 | 13s 53c | spirit 10, stamina 10 |
| 6664 Voodoo Mantle | 2 | 26 / 20 | 65 / 60 | 22s 30c | spirit 9, stamina 7 |
| 6665 Hexed Bracers | 2 | 26 / 20 | 65 / 60 | 22s 39c | agility 4, stamina 7 |
| 6666 Dredge Boots | 2 | 22 / 17 | 65 / 60 | 20s 77c | agility 6, stamina 7 |
| 6667 Engineer's Cloak | 2 | 27 / 16 | 65 / 60 | 24s 81c | intellect 3, stamina 8 |
| 6668 Draftsman Boots | 2 | 27 / 16 | 65 / 60 | 31s 13c | strength 6, stamina 6 |
| 6669 Sacred Band | 2 | 25 / 20 | 65 / 60 | 27s 58c | intellect 4, spirit 9 |
| 6670 Panther Armor | 2 | 27 / 20 | 65 / 60 | 41s 82c | agility 14, strength 3 |
| 6671 Juggernaut Leggings | 2 | 27 / 20 | 65 / 60 | 51s 71c | strength 13 |
| 6675 Tempered Bracers | 2 | 27 / 20 | 65 / 60 | 26s 23c | spirit 2, stamina 9 |
| 6676 Constable Buckler | 2 | 27 / 20 | 65 / 60 | 56s 15c | spirit 5, stamina 6 |
| 6677 Spellcrafter Wand | 2 | 26 / 17 | 65 / 60 | 60s 3c |  |
| 6678 Band of Elven Grace | 2 | 28 / 17 | 65 / 60 | 13s 55c | stamina 5, hitRating 6 |
| 6721 Chestplate of Kor | 2 | 24 / 19 | 65 / 60 | 35s 48c | strength 7, spirit 7, stamina 7 |
| 6722 Beastial Manacles | 2 | 30 / 20 | 65 / 60 | 33s 29c | strength 2, stamina 9 |
| 6726 Razzeric's Customized Seatbelt | 2 | 41 / 29 | 65 / 60 | 54s 52c | intellect 18, stamina 1 |
| 6727 Razzeric's Racing Grips | 2 | 41 / 29 | 65 / 60 | 54s 52c | agility 8, stamina 9 |
| 6729 Fizzle's Zippy Lighter | 2 | 38 / 28 | 65 / 60 | 88s 66c |  |
| 6732 Gnomish Mechanic's Gloves | 2 | 38 / 28 | 65 / 60 | 54s 52c | strength 8, intellect 7 |
| 6737 Dryleaf Pants | 2 | 35 / 28 | 65 / 60 | 54s 52c | spirit 10, stamina 10 |
| 6738 Bleeding Crescent | 2 | 35 / 28 | 65 / 60 | 86s 86c |  |
| 6739 Cliffrunner's Aim | 2 | 29 / 20 | 65 / 60 | 74s 80c |  |
| 6740 Azure Sash | 2 | 29 / 20 | 65 / 60 | 25s 3c | intellect 12, stamina 5 |
| 6743 Sustaining Ring | 2 | 25 / 19 | 65 / 60 | 29s 25c | spirit 10, stamina 2 |
| 6744 Gloves of Kapelan | 2 | 33 / 30 | 65 / 60 | 29s 75c | intellect 8, spellPower 10 |
| 6745 Swiftrunner Cape | 2 | 33 / 30 | 65 / 60 | 44s 79c | agility 8, stamina 3 |
| 6746 Basalt Buckler | 2 | 40 / 25 | 65 / 60 | 1g 16s 71c | intellect 11, stamina 3 |
| 6747 Enforcer Pauldrons | 2 | 40 / 25 | 65 / 60 | 82s 71c | strength 8, stamina 8 |
| 6757 Jaina's Signet Ring | 2 | 38 / 28 | 65 / 60 | 54s 52c | strength 3, stamina 7 |
| 6780 Lilac Sash | 2 | 36 / 30 | 65 / 60 | 39s 0c | intellect 14, spirit 5 |
| 6784 Braced Handguards | 2 | 36 / 30 | 65 / 60 | 50s 80c | agility 7, stamina 7 |
| 6790 Ring of Calm | 2 | 32 / 30 | 65 / 60 | 30s 80c | spirit 11 |
| 6791 Hellion Boots | 2 | 40 / 30 | 65 / 60 | 54s 52c | intellect 6, spirit 10, spellPower 5 |
| 6792 Sanguine Pauldrons | 2 | 40 / 30 | 65 / 60 | 54s 52c | strength 8, spirit 8 |
| 6793 Auric Bracers | 2 | 40 / 30 | 65 / 60 | 54s 52c | intellect 3, stamina 9 |
| 6794 Stormfire Gauntlets | 2 | 40 / 30 | 65 / 60 | 54s 52c | strength 10, spirit 4 |
| 6797 Eyepoker | 2 | 37 / 30 | 65 / 60 | 66s 38c |  |
| 6798 Blasting Hackbut | 2 | 37 / 30 | 65 / 60 | 66s 63c |  |
| 6801 Baroque Apron | 2 | 40 / 33 | 65 / 60 | 54s 52c | spirit 9, stamina 8, spellPower 9 |
| 6832 Cloak of Blight | 2 | 42 / 37 | 65 / 60 | 54s 52c | spirit 13 |
| 6898 Orb of Soran'ruk | 2 | 25 / 20 | 65 / 60 | 82s 65c |  |
| 6966 Elunite Axe | 2 | 15 / 10 | 65 / 60 | 17s 34c | stamina 8 |
| 6967 Elunite Sword | 2 | 15 / 10 | 65 / 60 | 17s 41c | stamina 8 |
| 6968 Elunite Hammer | 2 | 15 / 10 | 65 / 60 | 17s 47c | stamina 8 |
| 6969 Elunite Dagger | 2 | 15 / 10 | 65 / 60 | 17s 54c | stamina 8 |
| 6970 Furen's Favor | 2 | 20 / 20 | 65 / 60 | 22s 66c | strength 7 |
| 6971 Fire Hardened Coif | 2 | 31 / 20 | 65 / 60 | 55s 53c | agility 8, stamina 9 |
| 6978 Umbral Axe | 2 | 15 / 10 | 65 / 60 | 16s 82c | stamina 8 |
| 6979 Haggard's Axe | 2 | 15 / 10 | 65 / 60 | 16s 88c | stamina 8 |
| 6980 Haggard's Dagger | 2 | 15 / 10 | 65 / 60 | 16s 95c | stamina 8 |
| 6981 Umbral Dagger | 2 | 15 / 10 | 65 / 60 | 17s 1c | stamina 8 |
| 6982 Umbral Mace | 2 | 15 / 10 | 65 / 60 | 17s 8c | stamina 8 |
| 6983 Haggard's Hammer | 2 | 15 / 10 | 65 / 60 | 17s 14c | stamina 8 |
| 6984 Umbral Sword | 2 | 15 / 10 | 65 / 60 | 17s 21c | stamina 8 |
| 6985 Haggard's Sword | 2 | 15 / 10 | 65 / 60 | 17s 27c | stamina 8 |
| 6998 Nimbus Boots | 2 | 25 / 20 | 65 / 60 | 19s 36c | spirit 10, spellPower 8 |
| 7000 Heartwood Girdle | 2 | 25 / 20 | 65 / 60 | 16s 26c | spirit 7, stamina 7 |
| 7003 Beetle Clasps | 2 | 27 / 18 | 65 / 60 | 24s 53c | agility 3, stamina 8 |
| 7004 Prelacy Cape | 2 | 27 / 18 | 65 / 60 | 24s 63c | spirit 12 |
| 7106 Zodiac Gloves | 2 | 33 / 20 | 65 / 60 | 30s 87c | intellect 7, spirit 11 |
| 7107 Belt of the Stars | 2 | 33 / 20 | 65 / 60 | 46s 47c | strength 6, stamina 6 |
| 7108 Infantry Shield | 2 | 11 / 6 | 65 / 60 | 5s 23c |  |
| 7110 Silver-thread Armor | 2 | 31 / 26 | 65 / 60 | 51s 75c | intellect 7, spirit 18 |
| 7111 Nightsky Armor | 2 | 37 / 32 | 65 / 60 | 83s 24c | intellect 9, spirit 9, stamina 9 |
| 7112 Aurora Armor | 2 | 41 / 36 | 65 / 60 | 1g 13s 68c | spirit 19, stamina 5 |
| 7113 Mistscape Armor | 2 | 46 / 41 | 65 / 60 | 83s 84c | spirit 21, stamina 4 |
| 7115 Heirloom Axe | 2 | 15 / 10 | 65 / 60 | 17s 8c | stamina 8 |
| 7116 Heirloom Dagger | 2 | 15 / 10 | 65 / 60 | 17s 14c | stamina 8 |
| 7117 Heirloom Hammer | 2 | 15 / 10 | 65 / 60 | 17s 21c | stamina 8 |
| 7118 Heirloom Sword | 2 | 15 / 10 | 65 / 60 | 17s 27c | stamina 8 |
| 7120 Ruga's Bulwark | 2 | 20 / 20 | 65 / 60 | 22s 40c | strength 7 |
| 7129 Brutal Gauntlets | 2 | 31 / 20 | 65 / 60 | 38s 67c | strength 6, stamina 6 |
| 7130 Brutal Helm | 2 | 31 / 20 | 65 / 60 | 58s 22c | agility 8, stamina 9 |
| 7132 Brutal Legguards | 2 | 29 / 20 | 65 / 60 | 58s 46c | strength 8, stamina 8 |
| 7229 Explorer's Vest | 2 | 13 / 7 | 65 / 60 | 7s 14c | intellect 8, stamina 12 |
| 7298 Blade of Cunning | 2 | 13 / 10 | 65 / 60 | 11s 73c | agility 8 |
| 7326 Thun'grim's Axe | 2 | 15 / 10 | 65 / 60 | 17s 40c | stamina 8 |
| 7327 Thun'grim's Dagger | 2 | 15 / 10 | 65 / 60 | 17s 47c | stamina 8 |
| 7328 Thun'grim's Mace | 2 | 15 / 10 | 65 / 60 | 17s 53c | stamina 8 |
| 7329 Thun'grim's Sword | 2 | 15 / 10 | 65 / 60 | 17s 60c | stamina 8 |
| 7330 Infiltrator Buckler | 2 | 33 / 28 | 65 / 60 | 98s 8c |  |
| 7331 Phalanx Shield | 2 | 34 / 29 | 65 / 60 | 1g 8s 27c |  |
| 7332 Regal Armor | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7334 Efflorescent Robe | 2 | 28 / 17 | 65 / 60 | 38s 61c | intellect 4, critRating 16 |
| 7335 Grizzly Tunic | 2 | 28 / 17 | 65 / 60 | 48s 43c | stamina 15 |
| 7336 Wildwood Chain | 2 | 24 / 17 | 65 / 60 | 37s 75c | agility 2, strength 15 |
| 7344 Torch of Holy Flame | 2 | 33 / 20 | 65 / 60 | 1g 0s 0c | spirit 5 |
| 7353 Elder's Padded Armor | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 7354 Elder's Boots | 2 | 33 / 28 | 65 / 60 | 46s 63c |  |
| 7355 Elder's Bracers | 2 | 31 / 26 | 65 / 60 | 25s 78c |  |
| 7356 Elder's Cloak | 2 | 30 / 25 | 65 / 60 | 35s 28c |  |
| 7357 Elder's Hat | 2 | 34 / 29 | 65 / 60 | 46s 90c |  |
| 7366 Elder's Gloves | 2 | 32 / 27 | 65 / 60 | 27s 46c |  |
| 7367 Elder's Mantle | 2 | 33 / 28 | 65 / 60 | 45s 47c |  |
| 7368 Elder's Pants | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 7369 Elder's Robe | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 7370 Elder's Sash | 2 | 31 / 26 | 65 / 60 | 25s 32c |  |
| 7406 Infiltrator Cord | 2 | 32 / 27 | 65 / 60 | 34s 31c |  |
| 7407 Infiltrator Armor | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 7408 Infiltrator Shoulders | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 7409 Infiltrator Boots | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 7410 Infiltrator Bracers | 2 | 31 / 26 | 65 / 60 | 29s 37c |  |
| 7411 Infiltrator Cloak | 2 | 31 / 26 | 65 / 60 | 35s 39c |  |
| 7412 Infiltrator Gloves | 2 | 32 / 27 | 65 / 60 | 32s 56c |  |
| 7413 Infiltrator Cap | 2 | 33 / 28 | 65 / 60 | 53s 93c |  |
| 7414 Infiltrator Pants | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 7415 Dervish Spaulders | 2 | 29 / 24 | 65 / 60 | 37s 12c |  |
| 7416 Phalanx Bracers | 2 | 31 / 26 | 65 / 60 | 36s 7c |  |
| 7417 Phalanx Boots | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 7418 Phalanx Breastplate | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 7419 Phalanx Cloak | 2 | 30 / 25 | 65 / 60 | 33s 16c |  |
| 7420 Phalanx Headguard | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 7421 Phalanx Gauntlets | 2 | 33 / 28 | 65 / 60 | 44s 46c |  |
| 7422 Phalanx Girdle | 2 | 32 / 27 | 65 / 60 | 40s 57c |  |
| 7423 Phalanx Leggings | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 7424 Phalanx Spaulders | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 7429 Twilight Armor | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7430 Twilight Robe | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7431 Twilight Pants | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 7432 Twilight Cowl | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7433 Twilight Gloves | 2 | 37 / 32 | 65 / 60 | 42s 11c |  |
| 7434 Twilight Boots | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 7435 Twilight Mantle | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7436 Twilight Cape | 2 | 35 / 30 | 65 / 60 | 52s 80c |  |
| 7437 Twilight Cuffs | 2 | 36 / 31 | 65 / 60 | 38s 86c |  |
| 7438 Twilight Belt | 2 | 36 / 31 | 65 / 60 | 39s 1c |  |
| 7439 Sentinel Breastplate | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7440 Sentinel Trousers | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 7441 Sentinel Cap | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7443 Sentinel Gloves | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 7444 Sentinel Boots | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 7445 Sentinel Shoulders | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7446 Sentinel Cloak | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 7447 Sentinel Bracers | 2 | 36 / 31 | 65 / 60 | 51s 72c |  |
| 7448 Sentinel Girdle | 2 | 36 / 31 | 65 / 60 | 51s 91c |  |
| 7454 Knight's Breastplate | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 7455 Knight's Legguards | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 7456 Knight's Headguard | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7457 Knight's Gauntlets | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 7458 Knight's Boots | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 7459 Knight's Pauldrons | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 7460 Knight's Cloak | 2 | 34 / 29 | 65 / 60 | 50s 2c |  |
| 7461 Knight's Bracers | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 7462 Knight's Girdle | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 7463 Sentinel Buckler | 2 | 38 / 33 | 65 / 60 | 1g 55s 7c |  |
| 7465 Knight's Crest | 2 | 39 / 34 | 65 / 60 | 1g 68s 68c |  |
| 7468 Regal Robe | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7469 Regal Leggings | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 7470 Regal Wizard Hat | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7471 Regal Gloves | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7472 Regal Boots | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7473 Regal Mantle | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7474 Regal Cloak | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7475 Regal Cuffs | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7476 Regal Sash | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7477 Ranger Tunic | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7478 Ranger Leggings | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 7479 Ranger Helm | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7480 Ranger Gloves | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7481 Ranger Boots | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7482 Ranger Shoulders | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7483 Ranger Cloak | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7484 Ranger Wristguards | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7485 Ranger Cord | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7486 Captain's Breastplate | 2 | 44 / 39 | 65 / 60 | 64s 61c |  |
| 7487 Captain's Leggings | 2 | 43 / 38 | 65 / 60 | 62s 27c |  |
| 7488 Captain's Circlet | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7489 Captain's Gauntlets | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7490 Captain's Boots | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 7491 Captain's Shoulderguards | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 7492 Captain's Cloak | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 7493 Captain's Bracers | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 7494 Captain's Waistguard | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 7495 Captain's Buckler | 2 | 44 / 39 | 65 / 60 | 2g 38s 97c |  |
| 7496 Field Plate Shield | 2 | 43 / 38 | 65 / 60 | 2g 22s 7c |  |
| 7507 Arcane Orb | 2 | 10 / 10 | 65 / 60 | 8s 0c | spirit 5 |
| 7508 Ley Orb | 2 | 13 / 10 | 65 / 60 | 8s 0c | spirit 5 |
| 7511 Astral Knot Robe | 2 | 31 / 26 | 65 / 60 | 48s 46c | intellect 8, spirit 8, stamina 8 |
| 7512 Nether-lace Robe | 2 | 31 / 26 | 65 / 60 | 48s 64c | intellect 8, spirit 8, stamina 8 |
| 7517 Gossamer Tunic | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 7518 Gossamer Robe | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 7519 Gossamer Pants | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 7520 Gossamer Headpiece | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 7521 Gossamer Gloves | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7522 Gossamer Boots | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7523 Gossamer Shoulderpads | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7524 Gossamer Cape | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 7525 Gossamer Bracers | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7526 Gossamer Belt | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7527 Cabalist Chestpiece | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 7528 Cabalist Leggings | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 7529 Cabalist Helm | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 7530 Cabalist Gloves | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7531 Cabalist Boots | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7532 Cabalist Spaulders | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 7533 Cabalist Cloak | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 7534 Cabalist Bracers | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7535 Cabalist Belt | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7536 Champion's Wall Shield | 2 | 48 / 43 | 65 / 60 | 1g 63s 11c |  |
| 7537 Gothic Shield | 2 | 49 / 44 | 65 / 60 | 87s 58c |  |
| 7538 Champion's Armor | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 7539 Champion's Leggings | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 7540 Champion's Helmet | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 7541 Champion's Gauntlets | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7542 Champion's Greaves | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7543 Champion's Pauldrons | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 7544 Champion's Cape | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 7545 Champion's Bracers | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7546 Champion's Girdle | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 7552 Falcon's Hook | 2 | 44 / 39 | 65 / 60 | 50s 85c | agility 9, strength 3 |
| 7553 Band of the Unicorn | 2 | 48 / 43 | 65 / 60 | 50s 85c | spellPower 13 |
| 7554 Willow Branch | 2 | 19 / 14 | 65 / 60 | 20s 79c | hasteRating 4, spellPower 3 |
| 7555 Regal Star | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 7556 Twilight Orb | 2 | 40 / 35 | 65 / 60 | 54s 52c | hasteRating 4, spellPower 7 |
| 7557 Gossamer Rod | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 7558 Shimmering Stave | 2 | 25 / 20 | 65 / 60 | 32s 19c | hasteRating 5, spellPower 2 |
| 7606 Polar Gauntlets | 2 | 22 / 15 | 65 / 60 | 13s 95c | strength 10 |
| 7607 Sable Wand | 2 | 22 / 15 | 65 / 60 | 34s 99c |  |
| 7608 Seer's Fine Stein | 2 | 21 / 16 | 65 / 60 | 22s 13c | intellect 4, spirit 1 |
| 7609 Elder's Amber Stave | 2 | 35 / 30 | 65 / 60 | 54s 52c | hasteRating 3, spellPower 5 |
| 7610 Aurora Sphere | 2 | 41 / 36 | 65 / 60 | 1g 16s 23c | intellect 7, spirit 4 |
| 7611 Mistscape Stave | 2 | 46 / 41 | 65 / 60 | 73s 65c | intellect 9, stamina 3 |
| 7738 Evergreen Gloves | 2 | 18 / 10 | 65 / 60 | 5s 30c | intellect 11, spirit 7 |
| 7739 Timberland Cape | 2 | 18 / 10 | 65 / 60 | 7s 97c | spirit 12 |
| 7746 Explorers' League Commendation | 2 | 41 / 28 | 65 / 60 | 83s 18c | spirit 6, stamina 6 |
| 7747 Vile Protector | 2 | 41 / 28 | 65 / 60 | 95s 66c | strength 5 |
| 7749 Omega Orb | 2 | 41 / 28 | 65 / 60 | 54s 52c |  |
| 7750 Mantle of Woe | 2 | 33 / 25 | 65 / 60 | 42s 82c | intellect 13, spirit 7 |
| 7751 Vorrel's Boots | 2 | 30 / 25 | 65 / 60 | 40s 37c | agility 10, stamina 3 |
| 8071 Sizzle Stick | 2 | 23 / 15 | 65 / 60 | 38s 37c |  |
| 8106 Hibernal Armor | 2 | 51 / 45 | 65 / 60 | 1g 30s 49c | spirit 21, stamina 4 |
| 8107 Hibernal Boots | 2 | 47 / 42 | 65 / 60 | 74s 23c | intellect 7, stamina 11 |
| 8108 Hibernal Bracers | 2 | 47 / 42 | 65 / 60 | 54s 52c | intellect 12, stamina 3 |
| 8109 Hibernal Cloak | 2 | 46 / 41 | 65 / 60 | 62s 65c | spirit 10, stamina 4 |
| 8110 Hibernal Gloves | 2 | 47 / 42 | 65 / 60 | 54s 52c | intellect 11, spellPower 12 |
| 8111 Hibernal Mantle | 2 | 48 / 43 | 65 / 60 | 73s 63c | intellect 10, spirit 12 |
| 8112 Hibernal Pants | 2 | 49 / 44 | 65 / 60 | 1g 5s 45c | intellect 10, spirit 11, spellPower 13 |
| 8113 Hibernal Robe | 2 | 51 / 46 | 65 / 60 | 1g 21s 19c | intellect 23, stamina 4 |
| 8114 Hibernal Sash | 2 | 47 / 42 | 65 / 60 | 54s 52c | intellect 15, stamina 4 |
| 8115 Hibernal Cowl | 2 | 48 / 43 | 65 / 60 | 74s 76c | intellect 11, spirit 14 |
| 8116 Heraldic Belt | 2 | 47 / 42 | 65 / 60 | 57s 90c | strength 10, stamina 10 |
| 8117 Heraldic Boots | 2 | 47 / 42 | 65 / 60 | 89s 52c | agility 13, stamina 4 |
| 8118 Heraldic Bracers | 2 | 46 / 41 | 65 / 60 | 55s 46c | agility 8, stamina 5 |
| 8119 Heraldic Breastplate | 2 | 51 / 46 | 65 / 60 | 1g 59s 8c | strength 4, stamina 20 |
| 8120 Heraldic Cloak | 2 | 45 / 40 | 65 / 60 | 1g 24s 15c | agility 4, stamina 9 |
| 8121 Heraldic Gloves | 2 | 47 / 42 | 65 / 60 | 60s 55c | agility 10, strength 10 |
| 8122 Heraldic Headpiece | 2 | 48 / 43 | 65 / 60 | 98s 44c | intellect 9, spirit 8, stamina 14 |
| 8123 Heraldic Leggings | 2 | 49 / 44 | 65 / 60 | 1g 40s 95c | agility 14, spirit 13 |
| 8124 Heraldic Spaulders | 2 | 48 / 43 | 65 / 60 | 99s 15c | intellect 10, spirit 12 |
| 8125 Myrmidon's Bracers | 2 | 48 / 43 | 65 / 60 | 79s 60c | agility 5, intellect 5, spirit 5 |
| 8126 Myrmidon's Breastplate | 2 | 51 / 46 | 65 / 60 | 97s 86c | spirit 6, stamina 19 |
| 8127 Myrmidon's Cape | 2 | 47 / 42 | 65 / 60 | 74s 22c | spirit 3, stamina 10 |
| 8128 Myrmidon's Gauntlets | 2 | 49 / 44 | 65 / 60 | 77s 87c | intellect 11, stamina 11 |
| 8129 Myrmidon's Girdle | 2 | 49 / 44 | 65 / 60 | 78s 17c | intellect 12, stamina 10 |
| 8130 Myrmidon's Greaves | 2 | 49 / 44 | 65 / 60 | 1g 18s 24c | agility 14, intellect 4 |
| 8131 Myrmidon's Helm | 2 | 50 / 45 | 65 / 60 | 1g 26s 44c | agility 7, intellect 11, spirit 14 |
| 8132 Myrmidon's Leggings | 2 | 51 / 46 | 65 / 60 | 90s 53c | agility 14, spirit 14 |
| 8133 Myrmidon's Pauldrons | 2 | 50 / 45 | 65 / 60 | 1g 31s 47c | intellect 11, spirit 11 |
| 8134 Myrmidon's Defender | 2 | 51 / 46 | 65 / 60 | 99s 96c | agility 2, spirit 11, stamina 2 |
| 8135 Chromite Shield | 2 | 46 / 41 | 65 / 60 | 1g 40s 43c | strength 3, stamina 10 |
| 8137 Chromite Bracers | 2 | 43 / 40 | 65 / 60 | 1g 23s 52c | agility 4, stamina 8 |
| 8138 Chromite Chestplate | 2 | 47 / 42 | 65 / 60 | 1g 67s 70c | strength 11, spirit 10, stamina 11 |
| 8139 Chromite Gauntlets | 2 | 44 / 40 | 65 / 60 | 1g 34s 38c | agility 4, strength 12 |
| 8140 Chromite Girdle | 2 | 43 / 40 | 65 / 60 | 1g 24s 86c | strength 9, stamina 9 |
| 8141 Chromite Greaves | 2 | 44 / 40 | 65 / 60 | 2g 1s 47c | strength 4, stamina 12 |
| 8142 Chromite Barbute | 2 | 44 / 40 | 65 / 60 | 2g 2s 20c | agility 12, strength 12 |
| 8143 Chromite Legplates | 2 | 46 / 41 | 65 / 60 | 1g 58s 10c | strength 13, spirit 12 |
| 8144 Chromite Pauldrons | 2 | 45 / 40 | 65 / 60 | 2g 19s 92c | strength 10, stamina 9 |
| 8156 Jouster's Wristguards | 2 | 40 / 40 | 65 / 60 | 97s 68c | agility 2, stamina 9 |
| 8157 Jouster's Chestplate | 2 | 42 / 40 | 65 / 60 | 2g 27s 41c | strength 15, stamina 4 |
| 8158 Jouster's Gauntlets | 2 | 40 / 40 | 65 / 60 | 98s 40c | agility 3, strength 11 |
| 8159 Jouster's Girdle | 2 | 40 / 40 | 65 / 60 | 98s 75c | strength 10, stamina 4 |
| 8160 Jouster's Greaves | 2 | 40 / 40 | 65 / 60 | 1g 47s 54c | strength 8, stamina 8 |
| 8161 Jouster's Visor | 2 | 40 / 40 | 65 / 60 | 1g 48s 7c | agility 10, stamina 11 |
| 8162 Jouster's Legplates | 2 | 41 / 40 | 65 / 60 | 2g 14s 38c | strength 11, spirit 11 |
| 8163 Jouster's Pauldrons | 2 | 41 / 40 | 65 / 60 | 1g 61s 6c | strength 9, spirit 8 |
| 8178 Training Sword | 2 | 10 / 5 | 65 / 60 | 7s 66c |  |
| 8180 Hunting Bow | 2 | 11 / 6 | 65 / 60 | 6s 2c |  |
| 8183 Precision Bow | 2 | 27 / 22 | 65 / 60 | 60s 66c |  |
| 8184 Firestarter | 2 | 29 / 24 | 65 / 60 | 73s 69c |  |
| 8186 Dire Wand | 2 | 26 / 21 | 65 / 60 | 55s 78c |  |
| 8188 Explosive Shotgun | 2 | 37 / 32 | 65 / 60 | 1g 60s 36c |  |
| 8194 Goblin Nutcracker | 2 | 43 / 38 | 65 / 60 | 3g 46s 94c |  |
| 8196 Ebon Scimitar | 2 | 43 / 38 | 65 / 60 | 3g 49s 48c |  |
| 8199 Battlefield Destroyer | 2 | 47 / 42 | 65 / 60 | 1g 54s 13c |  |
| 8224 Silithid Ripper | 2 | 36 / 31 | 65 / 60 | 1g 91s 40c |  |
| 8245 Imperial Red Tunic | 2 | 56 / 51 | 65 / 60 | 1g 61s 54c | spirit 21, stamina 6 |
| 8246 Imperial Red Boots | 2 | 52 / 47 | 65 / 60 | 98s 97c | spirit 15, spellPower 5 |
| 8247 Imperial Red Bracers | 2 | 51 / 46 | 65 / 60 | 62s 47c | intellect 13, stamina 3 |
| 8248 Imperial Red Cloak | 2 | 50 / 45 | 65 / 60 | 87s 91c | intellect 13, spirit 4 |
| 8249 Imperial Red Gloves | 2 | 52 / 47 | 65 / 60 | 66s 71c | intellect 12, stamina 11 |
| 8250 Imperial Red Mantle | 2 | 52 / 47 | 65 / 60 | 1g 0s 43c | intellect 18, spellPower 6 |
| 8251 Imperial Red Pants | 2 | 54 / 49 | 65 / 60 | 1g 51s 0c | intellect 16, spellPower 18 |
| 8252 Imperial Red Robe | 2 | 56 / 51 | 65 / 60 | 1g 70s 29c | spirit 21, stamina 6 |
| 8253 Imperial Red Sash | 2 | 51 / 46 | 65 / 60 | 63s 85c | intellect 16, spellPower 5 |
| 8254 Imperial Red Circlet | 2 | 53 / 48 | 65 / 60 | 1g 8s 0c | intellect 14, spirit 15 |
| 8255 Serpentskin Girdle | 2 | 50 / 45 | 65 / 60 | 75s 13c | intellect 14, stamina 7 |
| 8256 Serpentskin Boots | 2 | 52 / 47 | 65 / 60 | 1g 28s 27c | agility 10, strength 7, stamina 8 |
| 8257 Serpentskin Bracers | 2 | 50 / 45 | 65 / 60 | 75s 66c | agility 3, intellect 2, stamina 11 |
| 8258 Serpentskin Armor | 2 | 56 / 51 | 65 / 60 | 1g 8s 73c | intellect 9, spirit 11, stamina 15 |
| 8259 Serpentskin Cloak | 2 | 50 / 45 | 65 / 60 | 91s 45c | agility 11, stamina 2 |
| 8260 Serpentskin Gloves | 2 | 52 / 47 | 65 / 60 | 86s 73c | agility 11, strength 11 |
| 8261 Serpentskin Helm | 2 | 54 / 49 | 65 / 60 | 1g 32s 72c | intellect 14, spirit 15 |
| 8262 Serpentskin Leggings | 2 | 54 / 49 | 65 / 60 | 91s 29c | agility 16, strength 13, stamina 5 |
| 8263 Serpentskin Spaulders | 2 | 53 / 48 | 65 / 60 | 1g 29s 67c | intellect 11, spirit 11 |
| 8264 Ebonhold Wristguards | 2 | 52 / 47 | 65 / 60 | 98s 22c | intellect 3, stamina 11 |
| 8265 Ebonhold Armor | 2 | 56 / 51 | 65 / 60 | 1g 24s 47c | intellect 6, stamina 22 |
| 8266 Ebonhold Cloak | 2 | 51 / 46 | 65 / 60 | 93s 36c | agility 7, spirit 9, stamina 4 |
| 8267 Ebonhold Gauntlets | 2 | 54 / 49 | 65 / 60 | 1g 11s 60c | intellect 7, spirit 14 |
| 8268 Ebonhold Girdle | 2 | 54 / 49 | 65 / 60 | 1g 12s 0c | intellect 15, stamina 7 |
| 8269 Ebonhold Boots | 2 | 55 / 50 | 65 / 60 | 89s 77c | spirit 4, stamina 16 |
| 8270 Ebonhold Helmet | 2 | 55 / 50 | 65 / 60 | 89s 70c | spirit 15, stamina 16 |
| 8271 Ebonhold Leggings | 2 | 56 / 51 | 65 / 60 | 1g 27s 24c | agility 5, spirit 14, stamina 14 |
| 8272 Ebonhold Shoulderpads | 2 | 54 / 49 | 65 / 60 | 1g 71s 22c | intellect 11, spirit 11 |
| 8273 Valorous Wristguards | 2 | 46 / 41 | 65 / 60 | 78s 64c | strength 9, stamina 4 |
| 8274 Valorous Chestguard | 2 | 51 / 46 | 65 / 60 | 1g 12s 13c | strength 20, spirit 3 |
| 8275 Ebonhold Buckler | 2 | 56 / 51 | 65 / 60 | 1g 37s 68c | spirit 12, stamina 4 |
| 8276 Valorous Gauntlets | 2 | 47 / 42 | 65 / 60 | 85s 84c | strength 14, stamina 2 |
| 8277 Valorous Girdle | 2 | 46 / 41 | 65 / 60 | 79s 77c | strength 13, stamina 3 |
| 8278 Valorous Greaves | 2 | 47 / 42 | 65 / 60 | 1g 19s 59c | agility 4, spirit 7, stamina 10 |
| 8279 Valorous Helm | 2 | 48 / 43 | 65 / 60 | 1g 29s 64c | agility 14, stamina 13 |
| 8280 Valorous Legguards | 2 | 49 / 44 | 65 / 60 | 93s 1c | strength 14, spirit 13 |
| 8281 Valorous Pauldrons | 2 | 48 / 43 | 65 / 60 | 1g 30s 63c | strength 10, spirit 10 |
| 8282 Valorous Shield | 2 | 51 / 46 | 65 / 60 | 98s 10c | strength 6, stamina 9 |
| 8283 Arcane Armor | 2 | 61 / 56 | 65 / 60 | 54s 52c | intellect 25, stamina 7 |
| 8284 Arcane Boots | 2 | 57 / 52 | 65 / 60 | 1g 31s 43c | intellect 4, spirit 16, stamina 3 |
| 8285 Arcane Bands | 2 | 56 / 51 | 65 / 60 | 82s 97c | intellect 12, stamina 6 |
| 8286 Arcane Cloak | 2 | 55 / 50 | 65 / 60 | 1g 17s 85c | spirit 12, stamina 3 |
| 8287 Arcane Gloves | 2 | 57 / 52 | 65 / 60 | 88s 59c | intellect 13, stamina 13 |
| 8288 Arcane Pads | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 19, stamina 4 |
| 8289 Arcane Leggings | 2 | 60 / 55 | 65 / 60 | 54s 52c | intellect 18, stamina 17 |
| 8290 Arcane Robe | 2 | 61 / 56 | 65 / 60 | 54s 52c | spirit 23, stamina 7 |
| 8291 Arcane Sash | 2 | 56 / 51 | 65 / 60 | 84s 81c | intellect 17, stamina 4 |
| 8292 Arcane Cover | 2 | 58 / 53 | 65 / 60 | 1g 43s 46c | intellect 15, spirit 10, stamina 10 |
| 8293 Traveler's Belt | 2 | 56 / 51 | 65 / 60 | 1g 6s 79c | intellect 17, stamina 5 |
| 8294 Traveler's Boots | 2 | 57 / 52 | 65 / 60 | 1g 58s 15c | agility 17, spirit 4 |
| 8295 Traveler's Bracers | 2 | 56 / 51 | 65 / 60 | 99s 85c | agility 11, stamina 6 |
| 8296 Traveler's Jerkin | 2 | 61 / 56 | 65 / 60 | 1g 67s 88c | intellect 23, spirit 10, stamina 6 |
| 8297 Traveler's Cloak | 2 | 55 / 50 | 65 / 60 | 1g 13s 92c | spirit 11, stamina 4 |
| 8298 Traveler's Gloves | 2 | 57 / 52 | 65 / 60 | 1g 7s 6c | strength 13, intellect 12 |
| 8299 Traveler's Helm | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 12, spirit 14, stamina 13 |
| 8300 Traveler's Leggings | 2 | 60 / 55 | 65 / 60 | 1g 68s 10c | agility 17, strength 17 |
| 8301 Traveler's Spaulders | 2 | 59 / 54 | 65 / 60 | 54s 52c | strength 13, spirit 13 |
| 8302 Hero's Bracers | 2 | 58 / 53 | 65 / 60 | 1g 38s 26c | agility 4, intellect 12 |
| 8303 Hero's Breastplate | 2 | 62 / 57 | 65 / 60 | 2g 9s 71c | spirit 24, stamina 7 |
| 8304 Hero's Cape | 2 | 57 / 52 | 65 / 60 | 1g 31s 42c | intellect 6, stamina 11 |
| 8305 Hero's Gauntlets | 2 | 59 / 54 | 65 / 60 | 54s 52c | agility 13, intellect 13 |
| 8306 Hero's Belt | 2 | 59 / 54 | 65 / 60 | 54s 52c | spirit 13, stamina 13 |
| 8307 Hero's Boots | 2 | 60 / 55 | 65 / 60 | 54s 52c | spirit 2, stamina 19 |
| 8308 Hero's Band | 2 | 60 / 55 | 65 / 60 | 54s 52c | agility 9, spirit 17, stamina 14 |
| 8309 Hero's Leggings | 2 | 61 / 56 | 65 / 60 | 2g 11s 48c | agility 18, spirit 17 |
| 8310 Hero's Pauldrons | 2 | 60 / 55 | 65 / 60 | 54s 52c | intellect 11, spirit 13 |
| 8311 Alabaster Plate Vambraces | 2 | 53 / 48 | 65 / 60 | 1g 28s 59c | agility 2, strength 3, stamina 12 |
| 8312 Alabaster Breastplate | 2 | 57 / 52 | 65 / 60 | 1g 61s 99c | strength 17, spirit 3, stamina 3 |
| 8313 Hero's Buckler | 2 | 62 / 57 | 65 / 60 | 2g 38s 5c | strength 7, intellect 12 |
| 8314 Alabaster Plate Gauntlets | 2 | 53 / 48 | 65 / 60 | 1g 17s 57c | agility 7, strength 14 |
| 8315 Alabaster Plate Girdle | 2 | 52 / 47 | 65 / 60 | 1g 11s 35c | strength 15, stamina 4 |
| 8316 Alabaster Plate Greaves | 2 | 53 / 48 | 65 / 60 | 88s 19c | strength 12, stamina 11 |
| 8317 Alabaster Plate Helmet | 2 | 54 / 49 | 65 / 60 | 93s 84c | spirit 15, stamina 16 |
| 8318 Alabaster Plate Leggings | 2 | 56 / 51 | 65 / 60 | 1g 41s 39c | strength 15, spirit 16, stamina 3 |
| 8319 Alabaster Plate Pauldrons | 2 | 55 / 50 | 65 / 60 | 1g 0s 23c | strength 12, spirit 12 |
| 8320 Alabaster Shield | 2 | 57 / 52 | 65 / 60 | 1g 38s 8c | strength 3, stamina 13 |
| 9243 Shriveled Heart | 2 | 45 / 40 | 65 / 60 | 1g 63s 10c | strength -6, spirit -6, stamina 15 |
| 9285 Field Plate Vambraces | 2 | 41 / 40 | 65 / 60 | 54s 52c |  |
| 9286 Field Plate Armor | 2 | 44 / 40 | 65 / 60 | 70s 69c |  |
| 9287 Field Plate Gauntlets | 2 | 41 / 40 | 65 / 60 | 54s 52c |  |
| 9288 Field Plate Girdle | 2 | 41 / 40 | 65 / 60 | 54s 52c |  |
| 9289 Field Plate Boots | 2 | 41 / 40 | 65 / 60 | 54s 52c |  |
| 9290 Field Plate Helmet | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 9291 Field Plate Leggings | 2 | 43 / 40 | 65 / 60 | 61s 86c |  |
| 9292 Field Plate Pauldrons | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 9382 Tromping Miner's Boots | 2 | 38 / 33 | 65 / 60 | 90s 20c | strength 8, stamina 7 |
| 9513 Ley Staff | 2 | 13 / 10 | 65 / 60 | 15s 51c | intellect 13, spirit 13 |
| 9514 Arcane Staff | 2 | 10 / 10 | 65 / 60 | 7s 66c | intellect 13, spirit 13 |
| 9515 Nether-lace Tunic | 2 | 31 / 26 | 65 / 60 | 50s 28c | intellect 13, stamina 9 |
| 9516 Astral Knot Blouse | 2 | 31 / 26 | 65 / 60 | 51s 78c | intellect 13, stamina 9 |
| 9518 Mud's Crushers | 2 | 36 / 32 | 65 / 60 | 47s 50c | strength 11 |
| 9519 Durtfeet Stompers | 2 | 36 / 32 | 65 / 60 | 54s 52c | intellect 6, spirit 13 |
| 9520 Silent Hunter | 2 | 41 / 30 | 65 / 60 | 1g 19s 60c | agility 9 |
| 9521 Skullsplitter | 2 | 41 / 30 | 65 / 60 | 87s 92c | strength 15, stamina 4 |
| 9522 Energized Stone Circle | 2 | 36 / 30 | 65 / 60 | 54s 52c | spirit 10, stamina 3 |
| 9527 Spellshifter Rod | 2 | 46 / 40 | 65 / 60 | 3g 61s 36c | intellect 20, stamina 7 |
| 9531 Gemshale Pauldrons | 2 | 46 / 40 | 65 / 60 | 61s 50c | strength 10, stamina 9 |
| 9535 Fire-welded Bracers | 2 | 30 / 20 | 65 / 60 | 35s 17c | agility 9, stamina 2 |
| 9536 Fairywing Mantle | 2 | 30 / 20 | 65 / 60 | 35s 30c | intellect 18, stamina 2 |
| 9598 Sleeping Robes | 2 | 10 / 3 | 65 / 60 | 2s 37c | stamina 15 |
| 9599 Barkmail Leggings | 2 | 10 / 4 | 65 / 60 | 3s 57c | stamina 14 |
| 9603 Gritroot Staff | 2 | 10 / 4 | 65 / 60 | 7s 55c | stamina 16 |
| 9604 Mechanic's Pipehammer | 2 | 30 / 25 | 65 / 60 | 92s 85c | intellect 5, stamina 16 |
| 9605 Repairman's Cape | 2 | 30 / 25 | 65 / 60 | 33s 92c | intellect 2, spirit 12 |
| 9607 Bastion of Stormwind | 2 | 25 / 20 | 65 / 60 | 44s 6c | defenseRating 9 |
| 9608 Shoni's Disarming Tool | 2 | 31 / 20 | 65 / 60 | 1g 25s 72c |  |
| 9609 Shilly Mitts | 2 | 31 / 20 | 65 / 60 | 25s 24c | intellect 9, spirit 9 |
| 9622 Reedknot Ring | 2 | 35 / 30 | 65 / 60 | 54s 52c | spirit 8, stamina 4 |
| 9626 Dwarven Charge | 2 | 42 / 35 | 65 / 60 | 54s 52c | strength 12, stamina 11 |
| 9627 Explorers' League Lodestar | 2 | 42 / 35 | 65 / 60 | 50s 85c | spirit 6, stamina 7 |
| 9630 Pratt's Handcrafted Boots | 2 | 45 / 40 | 65 / 60 | 54s 52c | agility 11, stamina 6 |
| 9631 Pratt's Handcrafted Gloves | 2 | 45 / 40 | 65 / 60 | 54s 52c | agility 9, strength 10 |
| 9632 Jangdor's Handcrafted Gloves | 2 | 45 / 40 | 65 / 60 | 54s 52c | agility 9, strength 10 |
| 9633 Jangdor's Handcrafted Boots | 2 | 45 / 40 | 65 / 60 | 54s 52c | agility 11, stamina 6 |
| 9634 Skilled Handling Gloves | 2 | 46 / 38 | 65 / 60 | 54s 52c | intellect 11, stamina 6, spellPower 7 |
| 9635 Master Apothecary Cape | 2 | 45 / 38 | 65 / 60 | 54s 52c | intellect 1, spirit 14 |
| 9636 Swashbuckler Sash | 2 | 45 / 40 | 65 / 60 | 54s 52c | stamina 9, spellPower 12 |
| 9637 Shinkicker Boots | 2 | 45 / 40 | 65 / 60 | 55s 48c | agility 9, strength 10 |
| 9638 Chelonian Cuffs | 2 | 50 / 40 | 65 / 60 | 54s 52c | intellect 11, stamina 4 |
| 9642 Band of the Great Tortoise | 2 | 50 / 40 | 65 / 60 | 41s 85c |  |
| 9643 Optomatic Deflector | 2 | 51 / 43 | 65 / 60 | 54s 52c | strength 5, blockRating 10 |
| 9644 Thermotastic Egg Timer | 2 | 51 / 43 | 65 / 60 | 54s 52c | agility 3, spirit 11 |
| 9645 Gnomish Inventor Boots | 2 | 49 / 43 | 65 / 60 | 54s 52c | intellect 2, spirit 11, stamina 7 |
| 9646 Gnomish Water Sinking Device | 2 | 49 / 43 | 65 / 60 | 54s 52c | agility -5, stamina 16 |
| 9647 Failed Flying Experiment | 2 | 48 / 40 | 65 / 60 | 54s 52c | agility 10, strength 10 |
| 9648 Chainlink Towel | 2 | 48 / 40 | 65 / 60 | 54s 52c | intellect 4, spirit 12 |
| 9654 Cairnstone Sliver | 2 | 50 / 42 | 65 / 60 | 54s 52c |  |
| 9655 Seedtime Hoop | 2 | 50 / 42 | 65 / 60 | 54s 52c | strength 4, spirit 10 |
| 9656 Granite Grips | 2 | 49 / 44 | 65 / 60 | 54s 52c | strength 15 |
| 9657 Vinehedge Cinch | 2 | 49 / 44 | 65 / 60 | 54s 52c | strength 14, stamina 3 |
| 9661 Earthclasp Barrier | 2 | 43 / 39 | 65 / 60 | 62s 70c | spirit 12, stamina 1 |
| 9662 Rushridge Boots | 2 | 43 / 39 | 65 / 60 | 54s 52c | agility 7, stamina 10 |
| 9663 Dawnrider's Chestpiece | 2 | 45 / 40 | 65 / 60 | 66s 66c | agility 16, spirit 5 |
| 9664 Sentinel's Guard | 2 | 45 / 40 | 65 / 60 | 58s 45c | agility 9, spirit 6, stamina 12 |
| 9678 Tok'kar's Murloc Basher | 2 | 43 / 35 | 65 / 60 | 54s 52c | stamina 18 |
| 9679 Tok'kar's Murloc Chopper | 2 | 43 / 35 | 65 / 60 | 54s 52c | strength 15, stamina 6 |
| 9680 Tok'kar's Murloc Shanker | 2 | 43 / 35 | 65 / 60 | 71s 67c | agility 7, stamina 4 |
| 9682 Leather Chef's Belt | 2 | 44 / 35 | 65 / 60 | 54s 52c | intellect 15, stamina 4 |
| 9687 Grappler's Belt | 2 | 33 / 30 | 65 / 60 | 38s 86c | strength 7, stamina 5 |
| 9698 Gloves of Insight | 2 | 33 / 30 | 65 / 60 | 37s 63c | intellect 7, stamina 8 |
| 9699 Garrison Cloak | 2 | 33 / 30 | 65 / 60 | 45s 31c | agility 4, stamina 7 |
| 9703 Scorched Cape | 2 | 43 / 37 | 65 / 60 | 54s 52c | spirit 12, stamina 3 |
| 9704 Rustler Gloves | 2 | 43 / 37 | 65 / 60 | 54s 52c | strength 9, intellect 9 |
| 9705 Tharg's Shoelace | 2 | 43 / 37 | 65 / 60 | 54s 52c | strength 13 |
| 9706 Tharg's Disk | 2 | 43 / 37 | 65 / 60 | 68s 75c | stamina 10 |
| 9747 Simple Britches | 2 | 14 / 9 | 65 / 60 | 5s 70c |  |
| 9748 Simple Robe | 2 | 15 / 10 | 65 / 60 | 6s 86c |  |
| 9749 Simple Blouse | 2 | 15 / 10 | 65 / 60 | 6s 89c |  |
| 9753 Gypsy Buckler | 2 | 12 / 7 | 65 / 60 | 6s 21c |  |
| 9756 Gypsy Trousers | 2 | 14 / 9 | 65 / 60 | 7s 36c |  |
| 9757 Gypsy Tunic | 2 | 15 / 10 | 65 / 60 | 9s 10c |  |
| 9763 Cadet Leggings | 2 | 14 / 9 | 65 / 60 | 8s 41c |  |
| 9764 Cadet Shield | 2 | 13 / 8 | 65 / 60 | 7s 51c |  |
| 9765 Cadet Vest | 2 | 15 / 10 | 65 / 60 | 10s 17c |  |
| 9766 Greenweave Sash | 2 | 22 / 17 | 65 / 60 | 9s 5c |  |
| 9767 Greenweave Sandals | 2 | 23 / 18 | 65 / 60 | 15s 40c |  |
| 9768 Greenweave Bracers | 2 | 21 / 16 | 65 / 60 | 7s 93c |  |
| 9769 Greenweave Branch | 2 | 27 / 22 | 65 / 60 | 32s 74c |  |
| 9770 Greenweave Cloak | 2 | 20 / 15 | 65 / 60 | 10s 43c |  |
| 9771 Greenweave Gloves | 2 | 25 / 20 | 65 / 60 | 13s 31c |  |
| 9772 Greenweave Leggings | 2 | 27 / 22 | 65 / 60 | 33s 22c |  |
| 9773 Greenweave Robe | 2 | 27 / 22 | 65 / 60 | 34s 24c |  |
| 9774 Greenweave Vest | 2 | 27 / 22 | 65 / 60 | 34s 36c |  |
| 9775 Bandit Cinch | 2 | 19 / 14 | 65 / 60 | 7s 90c |  |
| 9776 Bandit Boots | 2 | 20 / 15 | 65 / 60 | 13s 68c |  |
| 9777 Bandit Bracers | 2 | 19 / 14 | 65 / 60 | 7s 96c |  |
| 9778 Bandit Buckler | 2 | 20 / 15 | 65 / 60 | 23s 51c |  |
| 9779 Bandit Cloak | 2 | 18 / 13 | 65 / 60 | 8s 36c |  |
| 9780 Bandit Gloves | 2 | 20 / 15 | 65 / 60 | 9s 25c |  |
| 9781 Bandit Pants | 2 | 22 / 17 | 65 / 60 | 24s 55c |  |
| 9782 Bandit Jerkin | 2 | 23 / 18 | 65 / 60 | 27s 84c |  |
| 9783 Raider's Chestpiece | 2 | 20 / 15 | 65 / 60 | 20s 30c |  |
| 9784 Raider's Boots | 2 | 19 / 14 | 65 / 60 | 13s 35c |  |
| 9785 Raider's Bracers | 2 | 17 / 12 | 65 / 60 | 6s 73c |  |
| 9786 Raider's Cloak | 2 | 16 / 11 | 65 / 60 | 5s 87c |  |
| 9787 Raider's Gauntlets | 2 | 19 / 14 | 65 / 60 | 8s 96c |  |
| 9788 Raider's Belt | 2 | 18 / 13 | 65 / 60 | 7s 82c |  |
| 9789 Raider's Legguards | 2 | 19 / 14 | 65 / 60 | 18s 55c |  |
| 9790 Raider's Shield | 2 | 19 / 14 | 65 / 60 | 19s 86c |  |
| 9791 Ivycloth Tunic | 2 | 29 / 24 | 65 / 60 | 41s 12c |  |
| 9792 Ivycloth Boots | 2 | 25 / 20 | 65 / 60 | 20s 58c |  |
| 9793 Ivycloth Bracelets | 2 | 25 / 20 | 65 / 60 | 13s 77c |  |
| 9794 Ivycloth Cloak | 2 | 25 / 20 | 65 / 60 | 20s 73c |  |
| 9795 Ivycloth Gloves | 2 | 26 / 21 | 65 / 60 | 15s 67c |  |
| 9796 Ivycloth Mantle | 2 | 27 / 22 | 65 / 60 | 25s 96c |  |
| 9797 Ivycloth Pants | 2 | 28 / 23 | 65 / 60 | 38s 20c |  |
| 9798 Ivycloth Robe | 2 | 29 / 24 | 65 / 60 | 42s 17c |  |
| 9799 Ivycloth Sash | 2 | 26 / 21 | 65 / 60 | 15s 90c |  |
| 9800 Ivy Orb | 2 | 29 / 24 | 65 / 60 | 40s 55c |  |
| 9801 Superior Belt | 2 | 25 / 20 | 65 / 60 | 17s 71c |  |
| 9802 Superior Boots | 2 | 26 / 21 | 65 / 60 | 30s 13c |  |
| 9803 Superior Bracers | 2 | 26 / 21 | 65 / 60 | 18s 24c |  |
| 9804 Superior Buckler | 2 | 26 / 21 | 65 / 60 | 46s 86c |  |
| 9805 Superior Cloak | 2 | 24 / 19 | 65 / 60 | 17s 75c |  |
| 9806 Superior Gloves | 2 | 27 / 22 | 65 / 60 | 20s 85c |  |
| 9807 Superior Shoulders | 2 | 27 / 22 | 65 / 60 | 31s 39c |  |
| 9808 Superior Leggings | 2 | 28 / 23 | 65 / 60 | 46s 21c |  |
| 9809 Superior Tunic | 2 | 28 / 23 | 65 / 60 | 46s 38c |  |
| 9810 Fortified Boots | 2 | 25 / 20 | 65 / 60 | 30s 78c |  |
| 9811 Fortified Bracers | 2 | 24 / 19 | 65 / 60 | 18s 15c |  |
| 9812 Fortified Cloak | 2 | 22 / 17 | 65 / 60 | 14s 26c |  |
| 9813 Fortified Gauntlets | 2 | 25 / 20 | 65 / 60 | 20s 65c |  |
| 9814 Fortified Belt | 2 | 24 / 19 | 65 / 60 | 18s 34c |  |
| 9815 Fortified Leggings | 2 | 25 / 20 | 65 / 60 | 41s 60c |  |
| 9816 Fortified Shield | 2 | 25 / 20 | 65 / 60 | 44s 54c |  |
| 9817 Fortified Spaulders | 2 | 26 / 21 | 65 / 60 | 35s 67c |  |
| 9818 Fortified Chain | 2 | 25 / 20 | 65 / 60 | 42s 6c |  |
| 9819 Durable Tunic | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 9820 Durable Boots | 2 | 31 / 26 | 65 / 60 | 38s 54c |  |
| 9821 Durable Bracers | 2 | 30 / 25 | 65 / 60 | 21s 79c |  |
| 9822 Durable Cape | 2 | 29 / 24 | 65 / 60 | 29s 82c |  |
| 9823 Durable Gloves | 2 | 31 / 26 | 65 / 60 | 24s 15c |  |
| 9824 Durable Shoulders | 2 | 32 / 27 | 65 / 60 | 39s 99c |  |
| 9825 Durable Pants | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 9826 Durable Robe | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 9827 Scaled Leather Belt | 2 | 30 / 25 | 65 / 60 | 27s 85c |  |
| 9828 Scaled Leather Boots | 2 | 31 / 26 | 65 / 60 | 46s 13c |  |
| 9829 Scaled Leather Bracers | 2 | 29 / 24 | 65 / 60 | 25s 51c |  |
| 9830 Scaled Shield | 2 | 32 / 27 | 65 / 60 | 87s 23c |  |
| 9831 Scaled Cloak | 2 | 29 / 24 | 65 / 60 | 30s 83c |  |
| 9832 Scaled Leather Gloves | 2 | 31 / 26 | 65 / 60 | 31s 21c |  |
| 9833 Scaled Leather Leggings | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 9834 Scaled Leather Shoulders | 2 | 32 / 27 | 65 / 60 | 51s 86c |  |
| 9835 Scaled Leather Tunic | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 9836 Banded Armor | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 9837 Banded Bracers | 2 | 30 / 25 | 65 / 60 | 32s 18c |  |
| 9838 Banded Cloak | 2 | 29 / 24 | 65 / 60 | 29s 37c |  |
| 9839 Banded Gauntlets | 2 | 31 / 26 | 65 / 60 | 35s 67c |  |
| 9840 Banded Girdle | 2 | 31 / 26 | 65 / 60 | 35s 81c |  |
| 9841 Banded Leggings | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 9842 Banded Pauldrons | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 9843 Banded Shield | 2 | 33 / 28 | 65 / 60 | 93s 49c |  |
| 9844 Conjurer's Vest | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9845 Conjurer's Shoes | 2 | 35 / 30 | 65 / 60 | 53s 42c |  |
| 9846 Conjurer's Bracers | 2 | 35 / 30 | 65 / 60 | 35s 75c |  |
| 9847 Conjurer's Cloak | 2 | 33 / 28 | 65 / 60 | 44s 48c |  |
| 9848 Conjurer's Gloves | 2 | 36 / 31 | 65 / 60 | 39s 62c |  |
| 9849 Conjurer's Hood | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 9850 Conjurer's Mantle | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 9851 Conjurer's Breeches | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 9852 Conjurer's Robe | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9853 Conjurer's Cinch | 2 | 34 / 29 | 65 / 60 | 34s 21c |  |
| 9854 Archer's Jerkin | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9855 Archer's Belt | 2 | 35 / 30 | 65 / 60 | 47s 38c |  |
| 9856 Archer's Boots | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 9857 Archer's Bracers | 2 | 34 / 29 | 65 / 60 | 39s 26c |  |
| 9858 Archer's Buckler | 2 | 36 / 31 | 65 / 60 | 1g 22s 7c |  |
| 9859 Archer's Cap | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 9860 Archer's Cloak | 2 | 34 / 29 | 65 / 60 | 47s 66c |  |
| 9861 Archer's Gloves | 2 | 35 / 30 | 65 / 60 | 43s 85c |  |
| 9862 Archer's Trousers | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 9863 Archer's Shoulderpads | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 9864 Renegade Boots | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 9865 Renegade Bracers | 2 | 34 / 29 | 65 / 60 | 48s 56c |  |
| 9866 Renegade Chestguard | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9867 Renegade Cloak | 2 | 33 / 28 | 65 / 60 | 44s 48c |  |
| 9868 Renegade Gauntlets | 2 | 35 / 30 | 65 / 60 | 54s 1c |  |
| 9869 Renegade Belt | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 9870 Renegade Circlet | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 9871 Renegade Leggings | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 9872 Renegade Pauldrons | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 9873 Renegade Shield | 2 | 37 / 32 | 65 / 60 | 1g 45s 71c |  |
| 9874 Sorcerer Drape | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9875 Sorcerer Sash | 2 | 39 / 34 | 65 / 60 | 53s 49c |  |
| 9876 Sorcerer Slippers | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9877 Sorcerer Cloak | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9878 Sorcerer Hat | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 9879 Sorcerer Bracelets | 2 | 39 / 34 | 65 / 60 | 49s 12c |  |
| 9880 Sorcerer Gloves | 2 | 40 / 35 | 65 / 60 | 53s 26c |  |
| 9881 Sorcerer Mantle | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 9882 Sorcerer Sphere | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9883 Sorcerer Pants | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 9884 Sorcerer Robe | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9885 Huntsman's Boots | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9886 Huntsman's Bands | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 9887 Huntsman's Armor | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9889 Huntsman's Cap | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9890 Huntsman's Cape | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9891 Huntsman's Belt | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 9892 Huntsman's Gloves | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9893 Huntsman's Leggings | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 9894 Huntsman's Shoulders | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 9895 Jazeraint Boots | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9896 Jazeraint Bracers | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 9897 Jazeraint Chestguard | 2 | 42 / 37 | 65 / 60 | 54s 99c |  |
| 9898 Jazeraint Cloak | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 9899 Jazeraint Shield | 2 | 42 / 37 | 65 / 60 | 1g 98s 0c |  |
| 9900 Jazeraint Gauntlets | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9901 Jazeraint Belt | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 9902 Jazeraint Helm | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 9903 Jazeraint Leggings | 2 | 42 / 37 | 65 / 60 | 57s 77c |  |
| 9904 Jazeraint Pauldrons | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 9905 Royal Blouse | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9906 Royal Sash | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9907 Royal Boots | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9908 Royal Cape | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9909 Royal Bands | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9910 Royal Gloves | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9911 Royal Trousers | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 9912 Royal Amice | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 9913 Royal Gown | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9914 Royal Scepter | 2 | 48 / 43 | 65 / 60 | 54s 52c | hasteRating 5, spellPower 3 |
| 9915 Royal Headband | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 9916 Tracker's Mail Sash | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9917 Tracker's Boots | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9918 Brigade Defender | 2 | 45 / 40 | 65 / 60 | 2g 55s 31c |  |
| 9919 Tracker's Cloak | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9920 Tracker's Gloves | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9921 Tracker's Headband | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 9922 Tracker's Leggings | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 9923 Tracker's Shoulderpads | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 9924 Tracker's Tunic | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9925 Tracker's Wristguards | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9926 Brigade Boots | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9927 Brigade Bracers | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 9928 Brigade Breastplate | 2 | 45 / 40 | 65 / 60 | 66s 41c |  |
| 9929 Brigade Cloak | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 9930 Brigade Gauntlets | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9931 Brigade Girdle | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 9932 Brigade Circlet | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9933 Brigade Leggings | 2 | 45 / 40 | 65 / 60 | 62s 81c |  |
| 9934 Brigade Pauldrons | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 9935 Embossed Plate Shield | 2 | 45 / 40 | 65 / 60 | 2g 52s 43c |  |
| 9936 Abjurer's Boots | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9937 Abjurer's Bands | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9938 Abjurer's Cloak | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9939 Abjurer's Gloves | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9940 Abjurer's Hood | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 9941 Abjurer's Mantle | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9942 Abjurer's Pants | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 9943 Abjurer's Robe | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 9944 Abjurer's Crystal | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 9945 Abjurer's Sash | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9946 Abjurer's Tunic | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 9947 Chieftain's Belt | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9948 Chieftain's Boots | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9949 Chieftain's Bracers | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9950 Chieftain's Breastplate | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 9951 Chieftain's Cloak | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 9952 Chieftain's Gloves | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9953 Chieftain's Headdress | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 9954 Chieftain's Leggings | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 9955 Chieftain's Shoulders | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 9956 Warmonger's Bracers | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 9957 Warmonger's Chestpiece | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 9958 Warmonger's Buckler | 2 | 50 / 45 | 65 / 60 | 92s 3c |  |
| 9959 Warmonger's Cloak | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 9960 Warmonger's Gauntlets | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 9961 Warmonger's Belt | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 9962 Warmonger's Greaves | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9963 Warmonger's Circlet | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 9964 Warmonger's Leggings | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9965 Warmonger's Pauldrons | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 9966 Embossed Plate Armor | 2 | 45 / 40 | 65 / 60 | 78s 90c |  |
| 9967 Embossed Plate Gauntlets | 2 | 43 / 40 | 65 / 60 | 54s 52c |  |
| 9968 Embossed Plate Girdle | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 9969 Embossed Plate Helmet | 2 | 43 / 40 | 65 / 60 | 54s 52c |  |
| 9970 Embossed Plate Leggings | 2 | 44 / 40 | 65 / 60 | 67s 6c |  |
| 9971 Embossed Plate Pauldrons | 2 | 43 / 40 | 65 / 60 | 54s 52c |  |
| 9972 Embossed Plate Bracers | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 9973 Embossed Plate Boots | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 9974 Overlord's Shield | 2 | 52 / 47 | 65 / 60 | 1g 2s 81c |  |
| 10043 Pious Legwraps | 2 | 31 / 13 | 65 / 60 | 50s 84c | spirit 9, stamina 10 |
| 10057 Duskwoven Tunic | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10058 Duskwoven Sandals | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10059 Duskwoven Bracers | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10060 Duskwoven Cape | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10061 Duskwoven Turban | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10062 Duskwoven Gloves | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10063 Duskwoven Amice | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10064 Duskwoven Pants | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10065 Duskwoven Robe | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10066 Duskwoven Sash | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10067 Righteous Waistguard | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10068 Righteous Boots | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10069 Righteous Bracers | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10070 Righteous Armor | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10071 Righteous Cloak | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10072 Righteous Gloves | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10073 Righteous Helmet | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10074 Righteous Leggings | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10075 Righteous Spaulders | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10076 Lord's Armguards | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10077 Lord's Breastplate | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10078 Lord's Crest | 2 | 53 / 48 | 65 / 60 | 1g 16s 52c |  |
| 10079 Lord's Cape | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 10080 Lord's Gauntlets | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10081 Lord's Girdle | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10082 Lord's Boots | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10083 Lord's Crown | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10084 Lord's Legguards | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10085 Lord's Pauldrons | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10086 Gothic Plate Armor | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10087 Gothic Plate Gauntlets | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 10088 Gothic Plate Girdle | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 10089 Gothic Sabatons | 2 | 45 / 40 | 65 / 60 | 55s 48c |  |
| 10090 Gothic Plate Helmet | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 10091 Gothic Plate Leggings | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 10092 Gothic Plate Spaulders | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 10093 Revenant Deflector | 2 | 54 / 49 | 65 / 60 | 1g 18s 15c |  |
| 10094 Gothic Plate Vambraces | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 10095 Councillor's Boots | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10096 Councillor's Cuffs | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10097 Councillor's Circlet | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10098 Councillor's Cloak | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10099 Councillor's Gloves | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10100 Councillor's Shoulders | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10101 Councillor's Pants | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10102 Councillor's Robes | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10103 Councillor's Sash | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10104 Councillor's Tunic | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10105 Wanderer's Armor | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10106 Wanderer's Boots | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10107 Wanderer's Bracers | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10108 Wanderer's Cloak | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10109 Wanderer's Belt | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10110 Wanderer's Gloves | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10111 Wanderer's Hat | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10112 Wanderer's Leggings | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10113 Wanderer's Shoulders | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10118 Ornate Breastplate | 2 | 58 / 53 | 65 / 60 | 1g 94s 85c |  |
| 10119 Ornate Greaves | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10120 Ornate Cloak | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10121 Ornate Gauntlets | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10122 Ornate Girdle | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10123 Ornate Circlet | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10124 Ornate Legguards | 2 | 57 / 52 | 65 / 60 | 1g 69s 97c |  |
| 10125 Ornate Pauldrons | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10126 Ornate Bracers | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10127 Revenant Bracers | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10128 Revenant Chestplate | 2 | 54 / 49 | 65 / 60 | 1g 73s 65c |  |
| 10129 Revenant Gauntlets | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10130 Revenant Girdle | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10131 Revenant Boots | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10132 Revenant Helmet | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10133 Revenant Leggings | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10134 Revenant Shoulders | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10135 High Councillor's Tunic | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 10136 High Councillor's Bracers | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10137 High Councillor's Boots | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10138 High Councillor's Cloak | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10139 High Councillor's Circlet | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10140 High Councillor's Gloves | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10141 High Councillor's Pants | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10142 High Councillor's Mantle | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10143 High Councillor's Robe | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 10144 High Councillor's Sash | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10145 Mighty Girdle | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10146 Mighty Boots | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10147 Mighty Armsplints | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10148 Mighty Cloak | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10149 Mighty Gauntlets | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10150 Mighty Helmet | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10151 Mighty Tunic | 2 | 64 / 59 | 65 / 60 | 1g 84s 29c |  |
| 10152 Mighty Leggings | 2 | 63 / 58 | 65 / 60 | 1g 82s 51c |  |
| 10153 Mighty Spaulders | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10154 Mercurial Girdle | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10155 Mercurial Greaves | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10156 Mercurial Bracers | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10157 Mercurial Breastplate | 2 | 64 / 59 | 65 / 60 | 2g 25s 98c |  |
| 10158 Mercurial Guard | 2 | 64 / 59 | 65 / 60 | 2g 24s 70c |  |
| 10159 Mercurial Cloak | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10160 Mercurial Circlet | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10161 Mercurial Gauntlets | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10162 Mercurial Legguards | 2 | 63 / 58 | 65 / 60 | 2g 11s 5c |  |
| 10163 Mercurial Pauldrons | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10164 Templar Chestplate | 2 | 58 / 53 | 65 / 60 | 2g 15s 97c |  |
| 10165 Templar Gauntlets | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10166 Templar Girdle | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10167 Templar Boots | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10168 Templar Crown | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10169 Templar Legplates | 2 | 57 / 52 | 65 / 60 | 2g 7s 53c |  |
| 10170 Templar Pauldrons | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10171 Templar Bracers | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10172 Mystical Mantle | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10173 Mystical Bracers | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10174 Mystical Cape | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10175 Mystical Headwrap | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10176 Mystical Gloves | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10177 Mystical Leggings | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10178 Mystical Robe | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10179 Mystical Boots | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10180 Mystical Belt | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10181 Mystical Armor | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10182 Swashbuckler's Breastplate | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10183 Swashbuckler's Boots | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10184 Swashbuckler's Bracers | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10185 Swashbuckler's Cape | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10186 Swashbuckler's Gloves | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10187 Swashbuckler's Eyepatch | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10188 Swashbuckler's Leggings | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10189 Swashbuckler's Shoulderpads | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10190 Swashbuckler's Belt | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10191 Crusader's Armguards | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10192 Crusader's Boots | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10193 Crusader's Armor | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10194 Crusader's Cloak | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10195 Crusader's Shield | 2 | 55 / 50 | 65 / 60 | 1g 20s 13c |  |
| 10196 Crusader's Gauntlets | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10197 Crusader's Belt | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10198 Crusader's Helm | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10199 Crusader's Leggings | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 10200 Crusader's Pauldrons | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10201 Overlord's Greaves | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 10202 Overlord's Vambraces | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 10203 Overlord's Chestplate | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10204 Heavy Lamellar Shield | 2 | 55 / 50 | 65 / 60 | 1g 24s 30c |  |
| 10205 Overlord's Gauntlets | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10206 Overlord's Girdle | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 10207 Overlord's Crown | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 10208 Overlord's Legplates | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10209 Overlord's Spaulders | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 10210 Elegant Mantle | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10211 Elegant Boots | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10212 Elegant Cloak | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10213 Elegant Bracers | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10214 Elegant Gloves | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10215 Elegant Robes | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10216 Elegant Belt | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10217 Elegant Leggings | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10218 Elegant Tunic | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10219 Elegant Circlet | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10220 Nightshade Tunic | 2 | 63 / 58 | 65 / 60 | 1g 74s 49c |  |
| 10221 Nightshade Girdle | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10222 Nightshade Boots | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10223 Nightshade Armguards | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10224 Nightshade Cloak | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10225 Nightshade Gloves | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10226 Nightshade Helmet | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10227 Nightshade Leggings | 2 | 62 / 57 | 65 / 60 | 1g 81s 41c |  |
| 10228 Nightshade Spaulders | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10229 Engraved Bracers | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10230 Engraved Breastplate | 2 | 60 / 55 | 65 / 60 | 2g 14s 6c |  |
| 10231 Engraved Cape | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10232 Engraved Gauntlets | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10233 Engraved Girdle | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10234 Engraved Boots | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10235 Engraved Helm | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10236 Engraved Leggings | 2 | 59 / 54 | 65 / 60 | 1g 88s 47c |  |
| 10237 Engraved Pauldrons | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10238 Heavy Lamellar Boots | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10239 Heavy Lamellar Vambraces | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10240 Heavy Lamellar Chestpiece | 2 | 55 / 50 | 65 / 60 | 1g 83s 41c |  |
| 10241 Heavy Lamellar Helm | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10242 Heavy Lamellar Gauntlets | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 10243 Heavy Lamellar Girdle | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 10244 Heavy Lamellar Leggings | 2 | 54 / 49 | 65 / 60 | 1g 75s 58c |  |
| 10245 Heavy Lamellar Pauldrons | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 10247 Master's Boots | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10248 Master's Bracers | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10249 Master's Cloak | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10250 Master's Hat | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10251 Master's Gloves | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10252 Master's Leggings | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 10253 Master's Mantle | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10255 Master's Belt | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10256 Adventurer's Bracers | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10257 Adventurer's Boots | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10258 Adventurer's Cape | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10259 Adventurer's Belt | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10260 Adventurer's Gloves | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10261 Adventurer's Bandana | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10262 Adventurer's Legguards | 2 | 64 / 59 | 65 / 60 | 1g 82s 95c |  |
| 10263 Adventurer's Shoulders | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10265 Masterwork Bracers | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10267 Masterwork Cape | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10268 Masterwork Gauntlets | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10269 Masterwork Girdle | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10270 Masterwork Boots | 2 | 63 / 58 | 65 / 60 | 1g 67s 98c |  |
| 10272 Masterwork Circlet | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10273 Masterwork Legplates | 2 | 64 / 59 | 65 / 60 | 2g 12s 28c |  |
| 10274 Masterwork Pauldrons | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 10275 Emerald Breastplate | 2 | 60 / 55 | 65 / 60 | 2g 36s 31c |  |
| 10276 Emerald Sabatons | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10277 Emerald Gauntlets | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 10278 Emerald Girdle | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 10279 Emerald Helm | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10280 Emerald Legplates | 2 | 59 / 54 | 65 / 60 | 2g 29s 30c |  |
| 10281 Emerald Pauldrons | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 10282 Emerald Vambraces | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 10287 Greenweave Mantle | 2 | 26 / 21 | 65 / 60 | 24s 11c |  |
| 10288 Sage's Circlet | 2 | 31 / 26 | 65 / 60 | 35s 26c |  |
| 10289 Durable Hat | 2 | 32 / 27 | 65 / 60 | 38s 94c |  |
| 10329 Scarlet Belt | 2 | 37 / 32 | 65 / 60 | 62s 69c | strength 8, stamina 7 |
| 10331 Scarlet Gauntlets | 2 | 38 / 33 | 65 / 60 | 68s 23c | agility 7, strength 8 |
| 10333 Scarlet Wristguards | 2 | 36 / 31 | 65 / 60 | 54s 52c | stamina 9 |
| 10358 Duracin Bracers | 2 | 36 / 30 | 65 / 60 | 54s 52c | agility 8, stamina 3 |
| 10359 Everlast Boots | 2 | 36 / 30 | 65 / 60 | 54s 52c | spirit 15 |
| 10362 Ornate Shield | 2 | 58 / 53 | 65 / 60 | 1g 54s 75c |  |
| 10363 Engraved Wall | 2 | 60 / 55 | 65 / 60 | 2g 28s 30c |  |
| 10364 Templar Shield | 2 | 58 / 53 | 65 / 60 | 1g 55s 87c |  |
| 10365 Emerald Shield | 2 | 59 / 54 | 65 / 60 | 2g 18s 97c |  |
| 10366 Demon Guard | 2 | 63 / 58 | 65 / 60 | 2g 40s 41c |  |
| 10368 Imbued Plate Armor | 2 | 62 / 57 | 65 / 60 | 2g 42s 97c | strength 15, spirit 14, stamina 14 |
| 10369 Imbued Plate Gauntlets | 2 | 58 / 53 | 65 / 60 | 1g 62s 30c | agility 3, strength 18, stamina 3 |
| 10370 Imbued Plate Girdle | 2 | 57 / 52 | 65 / 60 | 1g 53s 69c | strength 13, stamina 12 |
| 10371 Imbued Plate Greaves | 2 | 58 / 53 | 65 / 60 | 1g 21s 72c | strength 13, spirit 12 |
| 10372 Imbued Plate Helmet | 2 | 59 / 54 | 65 / 60 | 1g 71s 4c | agility 17, stamina 17 |
| 10373 Imbued Plate Leggings | 2 | 61 / 56 | 65 / 60 | 2g 44s 15c | strength 18, spirit 17 |
| 10374 Imbued Plate Pauldrons | 2 | 59 / 54 | 65 / 60 | 1g 72s 30c | strength 13, spirit 13 |
| 10375 Imbued Plate Vambraces | 2 | 57 / 52 | 65 / 60 | 1g 56s 57c | intellect 4, stamina 12 |
| 10376 Commander's Boots | 2 | 60 / 55 | 65 / 60 | 1g 82s 24c |  |
| 10377 Commander's Vambraces | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10378 Commander's Armor | 2 | 63 / 58 | 65 / 60 | 2g 55s 52c |  |
| 10379 Commander's Helm | 2 | 61 / 56 | 65 / 60 | 1g 86s 82c |  |
| 10380 Commander's Gauntlets | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10381 Commander's Girdle | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 10382 Commander's Leggings | 2 | 62 / 57 | 65 / 60 | 2g 55s 74c |  |
| 10383 Commander's Pauldrons | 2 | 61 / 56 | 65 / 60 | 1g 76s 1c |  |
| 10385 Hyperion Greaves | 2 | 62 / 57 | 65 / 60 | 1g 79s 79c |  |
| 10386 Hyperion Gauntlets | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 10387 Hyperion Girdle | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 10388 Hyperion Helm | 2 | 63 / 58 | 65 / 60 | 1g 84s 31c |  |
| 10389 Hyperion Legplates | 2 | 64 / 59 | 65 / 60 | 2g 50s 47c |  |
| 10390 Hyperion Pauldrons | 2 | 63 / 58 | 65 / 60 | 1g 85s 71c |  |
| 10391 Hyperion Vambraces | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 10404 Durable Belt | 2 | 30 / 25 | 65 / 60 | 21s 62c |  |
| 10406 Scaled Leather Headband | 2 | 32 / 27 | 65 / 60 | 49s 42c |  |
| 10408 Banded Helm | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 10409 Banded Boots | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 10461 Shadowy Bracers | 2 | 45 / 40 | 65 / 60 | 54s 52c | intellect 9, spirit 4, spellPower 4 |
| 10462 Shadowy Belt | 2 | 47 / 40 | 65 / 60 | 54s 52c | intellect 12, spirit 4, stamina 7 |
| 10549 Rancher's Trousers | 2 | 12 / 6 | 65 / 60 | 4s 6c | spirit 10, stamina 10 |
| 10637 Brewer's Gloves | 2 | 15 / 10 | 65 / 60 | 3s 50c | intellect 9, spellPower 9 |
| 10638 Long Draping Cape | 2 | 15 / 10 | 65 / 60 | 5s 26c | stamina 9 |
| 10653 Trailblazer Boots | 2 | 30 / 15 | 65 / 60 | 40s 99c | agility 9, stamina 4 |
| 10654 Jutebraid Gloves | 2 | 31 / 15 | 65 / 60 | 24s 14c | intellect 8, spellPower 10 |
| 10657 Talbar Mantle | 2 | 26 / 10 | 65 / 60 | 23s 35c | intellect 12, stamina 6 |
| 10658 Quagmire Galoshes | 2 | 25 / 10 | 65 / 60 | 31s 24c | stamina 11 |
| 10700 Encarmine Boots | 2 | 45 / 37 | 65 / 60 | 54s 52c | intellect 8, stamina 8, spellPower 5 |
| 10701 Boots of Zua'tec | 2 | 45 / 37 | 65 / 60 | 56s 24c | spirit 2, stamina 13 |
| 10702 Enormous Ogre Boots | 2 | 43 / 37 | 65 / 60 | 54s 52c | strength 9, stamina 9 |
| 10703 Fiendish Skiv | 2 | 45 / 38 | 65 / 60 | 54s 52c | strength 8 |
| 10704 Chillnail Splinter | 2 | 46 / 38 | 65 / 60 | 68s 43c |  |
| 10705 Firwillow Wristbands | 2 | 47 / 38 | 65 / 60 | 54s 52c | intellect 14, spellPower 3 |
| 10706 Nightscale Girdle | 2 | 47 / 38 | 65 / 60 | 54s 52c | strength 14, stamina 2 |
| 10707 Steelsmith Greaves | 2 | 52 / 45 | 65 / 60 | 54s 52c | strength 11, stamina 11 |
| 10708 Skullspell Orb | 2 | 52 / 45 | 65 / 60 | 54s 52c | intellect 13 |
| 10739 Ring of Fortitude | 2 | 53 / 40 | 65 / 60 | 54s 52c | spirit 6, stamina 10 |
| 10740 Centurion Legplates | 2 | 53 / 40 | 65 / 60 | 54s 52c | agility 15, strength 15 |
| 10741 Lordrec Helmet | 2 | 53 / 40 | 65 / 60 | 67s 31c | agility 16, spirit 3, stamina 10 |
| 10742 Dragonflight Leggings | 2 | 51 / 40 | 65 / 60 | 64s 15c | intellect 6, spirit 14, spellPower 15 |
| 10743 Drakefire Headguard | 2 | 51 / 40 | 65 / 60 | 72s 44c | strength 5, intellect 9, spirit 15 |
| 10744 Axe of the Ebon Drake | 2 | 51 / 40 | 65 / 60 | 4g 3s 91c | strength 9 |
| 10745 Kaylari Shoulders | 2 | 50 / 40 | 65 / 60 | 56s 84c | strength 11, stamina 10 |
| 10746 Runesteel Vambraces | 2 | 50 / 40 | 65 / 60 | 54s 52c | strength 2, stamina 11 |
| 10747 Teacher's Sash | 2 | 41 / 37 | 65 / 60 | 54s 52c | intellect 18, stamina 1 |
| 10748 Wanderlust Boots | 2 | 41 / 37 | 65 / 60 | 54s 52c | agility 10, strength 5 |
| 10780 Mark of Hakkar | 2 | 55 / 40 | 65 / 60 | 1g 10s 85c | strength 7, stamina 10 |
| 10781 Hakkari Breastplate | 2 | 55 / 40 | 65 / 60 | 1g 88s 98c | agility 4, stamina 22 |
| 10782 Hakkari Shroud | 2 | 55 / 40 | 65 / 60 | 1g 13s 48c | intellect 16, stamina 16 |
| 10820 Jackseed Belt | 2 | 15 / 10 | 65 / 60 | 3s 46c | intellect 16 |
| 10821 Sower's Cloak | 2 | 15 / 10 | 65 / 60 | 5s 21c | spirit 12 |
| 10826 Staff of Lore | 2 | 48 / 43 | 65 / 60 | 2g 12s 51c | intellect 6, spirit 23 |
| 10827 Surveyor's Tunic | 2 | 48 / 43 | 65 / 60 | 54s 52c | strength 11, spirit 15 |
| 10919 Apothecary Gloves | 2 | 18 / 15 | 65 / 60 | 5s 38c | intellect 11, spirit 7 |
| 11122 Carrot on a Stick | 2 | 50 / 40 | 65 / 60 | 54s 52c |  |
| 11229 Brightscale Girdle | 2 | 32 / 26 | 65 / 60 | 42s 41c | strength 6, stamina 6 |
| 11265 Cragwood Maul | 2 | 42 / 37 | 65 / 60 | 2g 30s 64c | stamina 17 |
| 11469 Bloodband Bracers | 2 | 46 / 35 | 65 / 60 | 54s 52c | intellect 9, spirit 3, stamina 4 |
| 11502 Loreskin Shoulders | 2 | 46 / 38 | 65 / 60 | 54s 52c | strength 10, spirit 9 |
| 11853 Rambling Boots | 2 | 18 / 9 | 65 / 60 | 9s 71c | agility 10, stamina 3 |
| 11854 Samophlange Screwdriver | 2 | 19 / 10 | 65 / 60 | 37s 36c | spirit 21 |
| 11855 Tork Wrench | 2 | 19 / 10 | 65 / 60 | 15s 65c | strength 2, intellect 2 |
| 11856 Ceremonial Elven Blade | 2 | 45 / 40 | 65 / 60 | 54s 52c | agility 7, stamina 4 |
| 11857 Sanctimonial Rod | 2 | 46 / 40 | 65 / 60 | 3g 57s 40c | spirit 21, stamina 5 |
| 11858 Battlehard Cape | 2 | 45 / 37 | 65 / 60 | 54s 52c | stamina 8, attackPower 10 |
| 11859 Jademoon Orb | 2 | 45 / 37 | 65 / 60 | 54s 52c | intellect 4, spirit 8, stamina 3 |
| 11860 Charged Lightning Rod | 2 | 46 / 43 | 65 / 60 | 54s 52c |  |
| 11861 Girdle of Reprisal | 2 | 46 / 43 | 65 / 60 | 54s 52c | strength 12 |
| 11862 White Bone Band | 2 | 52 / 48 | 65 / 60 | 54s 52c | attackPower 24 |
| 11863 White Bone Shredder | 2 | 52 / 48 | 65 / 60 | 2g 26s 60c | agility 7, strength 4 |
| 11864 White Bone Spear | 2 | 52 / 48 | 65 / 60 | 2g 84s 24c | intellect 3, stamina 21 |
| 11865 Rancor Boots | 2 | 53 / 48 | 65 / 60 | 54s 52c | intellect 12, spellPower 14 |
| 11867 Maddening Gauntlets | 2 | 53 / 48 | 65 / 60 | 54s 52c | agility 5, strength 15 |
| 11868 Choking Band | 2 | 53 / 48 | 65 / 60 | 54s 52c | spirit 13 |
| 11869 Sha'ni's Ring | 2 | 53 / 48 | 65 / 60 | 54s 52c | spirit 6, stamina 10 |
| 11875 Breezecloud Bracers | 2 | 54 / 49 | 65 / 60 | 54s 52c | intellect 13, stamina 3 |
| 11884 Moonlit Amice | 2 | 33 / 30 | 65 / 60 | 46s 16c | spirit 8, stamina 9 |
| 11936 Relic Hunter Belt | 2 | 20 / 15 | 65 / 60 | 7s 11c | intellect 10, spirit 5, spellPower 5 |
| 11963 Penance Spaulders | 2 | 53 / 48 | 65 / 60 | 54s 52c | agility 8, spirit 7, stamina 11 |
| 11964 Swiftstrike Cudgel | 2 | 55 / 50 | 65 / 60 | 2g 51s 31c | hitRating 11 |
| 11965 Quartz Ring | 2 | 20 / 15 | 65 / 60 | 9s 29c |  |
| 11967 Zircon Band | 2 | 23 / 18 | 65 / 60 | 21s 76c |  |
| 11968 Amber Hoop | 2 | 26 / 21 | 65 / 60 | 19s 94c |  |
| 11969 Jacinth Circle | 2 | 29 / 24 | 65 / 60 | 34s 44c |  |
| 11970 Spinel Ring | 2 | 34 / 29 | 65 / 60 | 34s 21c |  |
| 11971 Amethyst Band | 2 | 37 / 32 | 65 / 60 | 79s 38c |  |
| 11972 Carnelian Loop | 2 | 40 / 35 | 65 / 60 | 92s 99c |  |
| 11973 Hematite Link | 2 | 43 / 38 | 65 / 60 | 79s 44c |  |
| 11974 Aquamarine Ring | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 11975 Topaz Ring | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 11976 Sardonyx Knuckle | 2 | 52 / 47 | 65 / 60 | 77s 78c |  |
| 11977 Serpentine Loop | 2 | 55 / 50 | 65 / 60 | 78s 97c |  |
| 11978 Jasper Link | 2 | 58 / 53 | 65 / 60 | 74s 15c |  |
| 11979 Peridot Circle | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 11980 Opal Ring | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 11981 Lead Band | 2 | 20 / 15 | 65 / 60 | 9s 93c |  |
| 11982 Viridian Band | 2 | 23 / 18 | 65 / 60 | 21s 26c |  |
| 11983 Chrome Ring | 2 | 26 / 21 | 65 / 60 | 22s 61c |  |
| 11984 Cobalt Ring | 2 | 29 / 24 | 65 / 60 | 43s 78c |  |
| 11985 Cerulean Ring | 2 | 35 / 30 | 65 / 60 | 42s 88c |  |
| 11986 Thallium Hoop | 2 | 39 / 34 | 65 / 60 | 34s 91c |  |
| 11987 Iridium Circle | 2 | 43 / 38 | 65 / 60 | 57s 72c |  |
| 11988 Tellurium Band | 2 | 47 / 42 | 65 / 60 | 71s 14c |  |
| 11989 Vanadium Loop | 2 | 51 / 46 | 65 / 60 | 74s 72c |  |
| 11990 Selenium Loop | 2 | 55 / 50 | 65 / 60 | 83s 6c |  |
| 11991 Quicksilver Ring | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 11992 Vermilion Band | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 11993 Clay Ring | 2 | 22 / 17 | 65 / 60 | 17s 49c |  |
| 11994 Coral Band | 2 | 25 / 20 | 65 / 60 | 26s 26c |  |
| 11995 Ivory Band | 2 | 28 / 23 | 65 / 60 | 18s 29c |  |
| 11996 Basalt Ring | 2 | 34 / 29 | 65 / 60 | 34s 27c |  |
| 11997 Greenstone Circle | 2 | 38 / 33 | 65 / 60 | 1g 29s 38c |  |
| 11998 Jet Loop | 2 | 42 / 37 | 65 / 60 | 57s 94c |  |
| 11999 Lodestone Hoop | 2 | 46 / 41 | 65 / 60 | 55s 39c |  |
| 12000 Limb Cleaver | 2 | 55 / 50 | 65 / 60 | 2g 56s 59c | strength 21, stamina 6 |
| 12001 Onyx Ring | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 12002 Marble Circle | 2 | 54 / 49 | 65 / 60 | 63s 22c |  |
| 12004 Obsidian Band | 2 | 58 / 53 | 65 / 60 | 91s 63c |  |
| 12005 Granite Ring | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 12006 Meadow Ring | 2 | 22 / 17 | 65 / 60 | 21s 29c |  |
| 12007 Prairie Ring | 2 | 25 / 20 | 65 / 60 | 21s 29c |  |
| 12008 Savannah Ring | 2 | 28 / 23 | 65 / 60 | 17s 91c |  |
| 12009 Tundra Ring | 2 | 33 / 28 | 65 / 60 | 43s 49c |  |
| 12010 Fen Ring | 2 | 37 / 32 | 65 / 60 | 49s 38c |  |
| 12011 Forest Hoop | 2 | 41 / 36 | 65 / 60 | 93s 0c |  |
| 12012 Marsh Ring | 2 | 45 / 40 | 65 / 60 | 49s 27c |  |
| 12013 Desert Ring | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 12014 Arctic Ring | 2 | 53 / 48 | 65 / 60 | 62s 90c |  |
| 12015 Swamp Ring | 2 | 57 / 52 | 65 / 60 | 88s 11c |  |
| 12016 Jungle Ring | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 12019 Cerulean Talisman | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 12020 Thallium Choker | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 12022 Iridium Chain | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 12023 Tellurium Necklace | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 12024 Vanadium Talisman | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 12025 Selenium Chain | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 12026 Quicksilver Pendant | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 12027 Vermilion Necklace | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 12028 Basalt Necklace | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 12029 Greenstone Talisman | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 12030 Jet Chain | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 12031 Lodestone Necklace | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 12032 Onyx Choker | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 12034 Marble Necklace | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 12035 Obsidian Pendant | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 12036 Granite Necklace | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 12038 Lagrave's Seal | 2 | 54 / 48 | 65 / 60 | 54s 52c | intellect 7, spirit 7, stamina 7 |
| 12039 Tundra Necklace | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 12040 Forest Pendant | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 12042 Marsh Chain | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 12043 Desert Choker | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 12044 Arctic Pendant | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 12045 Swamp Pendant | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 12046 Jungle Necklace | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 12047 Spectral Necklace | 2 | 30 / 25 | 65 / 60 | 65s 89c |  |
| 12049 Splintsteel Armor | 2 | 53 / 48 | 65 / 60 | 54s 52c | strength 12, spirit 12, stamina 12 |
| 12050 Hazecover Boots | 2 | 54 / 48 | 65 / 60 | 54s 52c | spirit 7, stamina 8, spellPower 5 |
| 12051 Brazen Gauntlets | 2 | 54 / 48 | 65 / 60 | 54s 52c | agility 12, strength 12, stamina 2 |
| 12052 Ring of the Moon | 2 | 21 / 16 | 65 / 60 | 16s 75c | strength 2, stamina 7 |
| 12053 Volcanic Rock Ring | 2 | 21 / 16 | 65 / 60 | 16s 75c | intellect 10, stamina 3 |
| 12054 Demon Band | 2 | 24 / 19 | 65 / 60 | 16s 75c | strength 5, spirit 3, stamina 3 |
| 12055 Stardust Band | 2 | 52 / 47 | 65 / 60 | 83s 75c | intellect 6, spirit 3, stamina 6 |
| 12056 Ring of the Heavens | 2 | 56 / 51 | 65 / 60 | 83s 75c | spirit 3, stamina 13 |
| 12057 Dragonscale Band | 2 | 60 / 55 | 65 / 60 | 54s 52c | spirit 4, stamina 13 |
| 12058 Demonic Bone Ring | 2 | 64 / 59 | 65 / 60 | 54s 52c | strength 8, spirit 5, stamina 5 |
| 12102 Ring of the Aristocrat | 2 | 54 / 50 | 65 / 60 | 54s 52c | spirit 6, stamina 10 |
| 12295 Leggings of the People's Militia | 2 | 15 / 10 | 65 / 60 | 7s 7c | spirit 11, spellPower 11 |
| 12296 Spark of the People's Militia | 2 | 17 / 9 | 65 / 60 | 18s 6c |  |
| 12522 Bingles' Flying Gloves | 2 | 15 / 12 | 65 / 60 | 4s 55c | agility 8, intellect 8 |
| 13473 Felstone Good Luck Charm | 2 | 54 / 50 | 65 / 60 | 54s 52c |  |
| 13525 Darkbind Fingers | 2 | 62 / 57 | 65 / 60 | 67s 59c |  |
| 13526 Flamescarred Girdle | 2 | 62 / 57 | 65 / 60 | 84s 81c |  |
| 13527 Lavawalker Greaves | 2 | 62 / 57 | 65 / 60 | 1g 78s 45c |  |
| 13528 Twilight Void Bracers | 2 | 62 / 57 | 65 / 60 | 1g 2s 55c |  |
| 13530 Fangdrip Runners | 2 | 61 / 56 | 65 / 60 | 1g 1s 94c |  |
| 13531 Crypt Stalker Leggings | 2 | 61 / 56 | 65 / 60 | 1g 70s 54c |  |
| 13532 Darkspinner Claws | 2 | 61 / 56 | 65 / 60 | 1g 2s 70c |  |
| 13533 Acid-etched Pauldrons | 2 | 61 / 56 | 65 / 60 | 1g 80s 7c |  |
| 13535 Coldtouch Phantom Wraps | 2 | 60 / 55 | 65 / 60 | 1g 40s 24c |  |
| 13537 Chillhide Bracers | 2 | 60 / 55 | 65 / 60 | 88s 28c |  |
| 13538 Windshrieker Pauldrons | 2 | 60 / 55 | 65 / 60 | 1g 60s 19c |  |
| 13539 Banshee's Touch | 2 | 60 / 55 | 65 / 60 | 1g 25s 19c |  |
| 14025 Mystic's Belt | 2 | 17 / 12 | 65 / 60 | 4s 71c | spirit 9, spellPower 9 |
| 14090 Beaded Britches | 2 | 11 / 6 | 65 / 60 | 2s 99c |  |
| 14091 Beaded Robe | 2 | 11 / 6 | 65 / 60 | 3s 0c |  |
| 14094 Beaded Wraps | 2 | 11 / 6 | 65 / 60 | 3s 4c |  |
| 14096 Native Vest | 2 | 16 / 11 | 65 / 60 | 8s 14c |  |
| 14097 Native Pants | 2 | 14 / 9 | 65 / 60 | 5s 92c |  |
| 14109 Native Robe | 2 | 16 / 11 | 65 / 60 | 8s 53c |  |
| 14113 Aboriginal Sash | 2 | 15 / 10 | 65 / 60 | 3s 50c |  |
| 14114 Aboriginal Footwraps | 2 | 16 / 11 | 65 / 60 | 6s 6c |  |
| 14117 Aboriginal Gloves | 2 | 16 / 11 | 65 / 60 | 4s 8c |  |
| 14119 Aboriginal Loincloth | 2 | 17 / 12 | 65 / 60 | 9s 46c |  |
| 14120 Aboriginal Robe | 2 | 20 / 15 | 65 / 60 | 14s 44c |  |
| 14121 Aboriginal Vest | 2 | 20 / 15 | 65 / 60 | 14s 49c |  |
| 14122 Ritual Bands | 2 | 18 / 13 | 65 / 60 | 5s 50c |  |
| 14123 Ritual Cape | 2 | 17 / 12 | 65 / 60 | 7s 20c |  |
| 14124 Ritual Gloves | 2 | 20 / 15 | 65 / 60 | 7s 32c |  |
| 14125 Ritual Leggings | 2 | 21 / 16 | 65 / 60 | 16s 91c |  |
| 14127 Ritual Shroud | 2 | 24 / 19 | 65 / 60 | 25s 0c |  |
| 14129 Ritual Sandals | 2 | 20 / 15 | 65 / 60 | 10s 40c |  |
| 14131 Ritual Belt | 2 | 19 / 14 | 65 / 60 | 6s 7c |  |
| 14133 Ritual Tunic | 2 | 24 / 19 | 65 / 60 | 23s 76c |  |
| 14158 Pagan Vest | 2 | 26 / 21 | 65 / 60 | 30s 90c |  |
| 14159 Pagan Shoes | 2 | 22 / 17 | 65 / 60 | 14s 27c |  |
| 14160 Pagan Bands | 2 | 19 / 14 | 65 / 60 | 6s 28c |  |
| 14161 Pagan Cape | 2 | 18 / 13 | 65 / 60 | 8s 43c |  |
| 14162 Pagan Mitts | 2 | 23 / 18 | 65 / 60 | 11s 15c |  |
| 14163 Pagan Wraps | 2 | 26 / 21 | 65 / 60 | 29s 21c |  |
| 14164 Pagan Belt | 2 | 21 / 16 | 65 / 60 | 7s 82c |  |
| 14165 Pagan Britches | 2 | 25 / 20 | 65 / 60 | 26s 5c |  |
| 14166 Buccaneer's Bracers | 2 | 19 / 14 | 65 / 60 | 5s 96c |  |
| 14167 Buccaneer's Cape | 2 | 19 / 14 | 65 / 60 | 8s 97c |  |
| 14168 Buccaneer's Gloves | 2 | 20 / 15 | 65 / 60 | 6s 90c |  |
| 14171 Buccaneer's Pants | 2 | 22 / 17 | 65 / 60 | 18s 47c |  |
| 14172 Buccaneer's Robes | 2 | 23 / 18 | 65 / 60 | 20s 95c |  |
| 14173 Buccaneer's Cord | 2 | 20 / 15 | 65 / 60 | 7s 3c |  |
| 14174 Buccaneer's Boots | 2 | 19 / 14 | 65 / 60 | 9s 21c |  |
| 14175 Buccaneer's Vest | 2 | 23 / 18 | 65 / 60 | 21s 18c |  |
| 14176 Watcher's Boots | 2 | 26 / 21 | 65 / 60 | 23s 0c |  |
| 14177 Watcher's Cuffs | 2 | 26 / 21 | 65 / 60 | 15s 80c |  |
| 14178 Watcher's Cap | 2 | 31 / 26 | 65 / 60 | 38s 31c |  |
| 14179 Watcher's Cape | 2 | 24 / 19 | 65 / 60 | 18s 69c |  |
| 14180 Watcher's Jerkin | 2 | 30 / 25 | 65 / 60 | 46s 76c |  |
| 14181 Watcher's Handwraps | 2 | 28 / 23 | 65 / 60 | 19s 39c |  |
| 14182 Watcher's Mantle | 2 | 28 / 23 | 65 / 60 | 29s 19c |  |
| 14183 Watcher's Leggings | 2 | 30 / 25 | 65 / 60 | 42s 76c |  |
| 14184 Watcher's Robes | 2 | 30 / 25 | 65 / 60 | 42s 92c |  |
| 14185 Watcher's Cinch | 2 | 27 / 22 | 65 / 60 | 16s 19c |  |
| 14186 Raincaller Mantle | 2 | 29 / 24 | 65 / 60 | 29s 49c |  |
| 14187 Raincaller Cuffs | 2 | 28 / 23 | 65 / 60 | 17s 94c |  |
| 14188 Raincaller Cloak | 2 | 27 / 22 | 65 / 60 | 24s 56c |  |
| 14189 Raincaller Cap | 2 | 32 / 27 | 65 / 60 | 39s 70c |  |
| 14190 Raincaller Vest | 2 | 31 / 26 | 65 / 60 | 48s 31c |  |
| 14191 Raincaller Mitts | 2 | 30 / 25 | 65 / 60 | 22s 4c |  |
| 14192 Raincaller Robes | 2 | 31 / 26 | 65 / 60 | 48s 67c |  |
| 14193 Raincaller Pants | 2 | 31 / 26 | 65 / 60 | 50s 16c |  |
| 14194 Raincaller Cord | 2 | 28 / 23 | 65 / 60 | 18s 91c |  |
| 14195 Raincaller Boots | 2 | 29 / 24 | 65 / 60 | 31s 31c |  |
| 14196 Thistlefur Sandals | 2 | 32 / 27 | 65 / 60 | 41s 83c |  |
| 14197 Thistlefur Bands | 2 | 30 / 25 | 65 / 60 | 23s 13c |  |
| 14198 Thistlefur Cloak | 2 | 31 / 26 | 65 / 60 | 38s 30c |  |
| 14199 Thistlefur Gloves | 2 | 33 / 28 | 65 / 60 | 31s 0c |  |
| 14200 Thistlefur Cap | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 14201 Thistlefur Mantle | 2 | 34 / 29 | 65 / 60 | 51s 52c |  |
| 14202 Thistlefur Jerkin | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 14203 Thistlefur Pants | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 14204 Thistlefur Robe | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 14205 Thistlefur Belt | 2 | 32 / 27 | 65 / 60 | 26s 7c |  |
| 14206 Vital Bracelets | 2 | 32 / 27 | 65 / 60 | 26s 16c |  |
| 14207 Vital Leggings | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 14208 Vital Headband | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 14209 Vital Sash | 2 | 33 / 28 | 65 / 60 | 29s 90c |  |
| 14210 Vital Cape | 2 | 32 / 27 | 65 / 60 | 40s 93c |  |
| 14211 Vital Handwraps | 2 | 34 / 29 | 65 / 60 | 33s 14c |  |
| 14212 Vital Shoulders | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 14213 Vital Raiment | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 14214 Vital Boots | 2 | 34 / 29 | 65 / 60 | 50s 25c |  |
| 14215 Vital Tunic | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 14216 Geomancer's Jerkin | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14217 Geomancer's Cord | 2 | 36 / 31 | 65 / 60 | 40s 97c |  |
| 14218 Geomancer's Boots | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 14219 Geomancer's Cloak | 2 | 34 / 29 | 65 / 60 | 51s 15c |  |
| 14220 Geomancer's Cap | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 14221 Geomancer's Bracers | 2 | 35 / 30 | 65 / 60 | 37s 78c |  |
| 14222 Geomancer's Gloves | 2 | 37 / 32 | 65 / 60 | 45s 87c |  |
| 14223 Geomancer's Spaulders | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 14224 Geomancer's Trousers | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 14225 Geomancer's Wraps | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14226 Embersilk Bracelets | 2 | 37 / 32 | 65 / 60 | 43s 29c |  |
| 14228 Embersilk Coronet | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14229 Embersilk Cloak | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 14230 Embersilk Tunic | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 14231 Embersilk Mitts | 2 | 38 / 33 | 65 / 60 | 47s 63c |  |
| 14232 Embersilk Mantle | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 14233 Embersilk Leggings | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 14234 Embersilk Robes | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 14235 Embersilk Cord | 2 | 37 / 32 | 65 / 60 | 44s 74c |  |
| 14236 Embersilk Boots | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 14237 Darkmist Armor | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14238 Darkmist Boots | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14239 Darkmist Cape | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 14240 Darkmist Bands | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 14241 Darkmist Handguards | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14242 Darkmist Pants | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 14243 Darkmist Mantle | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 14244 Darkmist Wraps | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14245 Darkmist Girdle | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14246 Darkmist Wizard Hat | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 14247 Lunar Mantle | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 14248 Lunar Bindings | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 14249 Lunar Vest | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14250 Lunar Slippers | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 14251 Lunar Cloak | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 14252 Lunar Coronet | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14253 Lunar Handwraps | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 14254 Lunar Raiment | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14255 Lunar Belt | 2 | 42 / 36 | 65 / 60 | 54s 52c |  |
| 14257 Lunar Leggings | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14258 Bloodwoven Cord | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14259 Bloodwoven Boots | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14260 Bloodwoven Bracers | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 14261 Bloodwoven Cloak | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 14262 Bloodwoven Mitts | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14263 Bloodwoven Mask | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14264 Bloodwoven Pants | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14265 Bloodwoven Wraps | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14266 Bloodwoven Pads | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14267 Bloodwoven Jerkin | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14268 Gaea's Cuffs | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14269 Gaea's Slippers | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14270 Gaea's Cloak | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14271 Gaea's Circlet | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14272 Gaea's Handwraps | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14273 Gaea's Amice | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14274 Gaea's Leggings | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14275 Gaea's Raiment | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14276 Gaea's Belt | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14277 Gaea's Tunic | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14278 Opulent Mantle | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14279 Opulent Bracers | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14280 Opulent Cape | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14281 Opulent Crown | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 14282 Opulent Gloves | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14283 Opulent Leggings | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 14284 Opulent Robes | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14285 Opulent Boots | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14286 Opulent Belt | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14287 Opulent Tunic | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14288 Arachnidian Armor | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14289 Arachnidian Girdle | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14290 Arachnidian Footpads | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14291 Arachnidian Bracelets | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14292 Arachnidian Cape | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14293 Arachnidian Circlet | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14294 Arachnidian Gloves | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14295 Arachnidian Legguards | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14296 Arachnidian Pauldrons | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14297 Arachnidian Robes | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14298 Bonecaster's Spaulders | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14299 Bonecaster's Boots | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 14300 Bonecaster's Cape | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14301 Bonecaster's Bindings | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 14302 Bonecaster's Gloves | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14303 Bonecaster's Shroud | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 14304 Bonecaster's Belt | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14305 Bonecaster's Sarong | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14306 Bonecaster's Vest | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 14307 Bonecaster's Crown | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 14308 Celestial Tunic | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14309 Celestial Belt | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14310 Celestial Slippers | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 14311 Celestial Bindings | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14312 Celestial Crown | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14313 Celestial Cape | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 14314 Celestial Handwraps | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 14315 Celestial Kilt | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 14316 Celestial Pauldrons | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 14317 Celestial Silk Robes | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14318 Resplendent Tunic | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 14319 Resplendent Boots | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 14320 Resplendent Bracelets | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14321 Resplendent Cloak | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14322 Resplendent Circlet | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 14323 Resplendent Gauntlets | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 14324 Resplendent Sarong | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 14325 Resplendent Epaulets | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14326 Resplendent Robes | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 14327 Resplendent Belt | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 14329 Eternal Boots | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 14330 Eternal Bindings | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14331 Eternal Cloak | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 14332 Eternal Crown | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 14333 Eternal Gloves | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 14334 Eternal Sarong | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 14335 Eternal Spaulders | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 14337 Eternal Cord | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14364 Mystic's Slippers | 2 | 18 / 13 | 65 / 60 | 8s 13c | intellect 8, stamina 8 |
| 14365 Mystic's Cape | 2 | 15 / 10 | 65 / 60 | 5s 36c | agility 6, spirit 6 |
| 14366 Mystic's Bracelets | 2 | 17 / 12 | 65 / 60 | 4s 75c | intellect 9, stamina 5 |
| 14367 Mystic's Gloves | 2 | 19 / 14 | 65 / 60 | 6s 30c | spirit 14 |
| 14369 Mystic's Wrap | 2 | 23 / 18 | 65 / 60 | 20s 25c | intellect 16, stamina 7 |
| 14370 Mystic's Woolies | 2 | 19 / 14 | 65 / 60 | 11s 83c | spirit 19 |
| 14371 Mystic's Robe | 2 | 23 / 18 | 65 / 60 | 20s 40c | intellect 16, spellPower 9 |
| 14372 Sanguine Armor | 2 | 28 / 23 | 65 / 60 | 35s 76c | intellect 10, stamina 11 |
| 14373 Sanguine Belt | 2 | 25 / 20 | 65 / 60 | 13s 13c | intellect 10, stamina 6 |
| 14374 Sanguine Sandals | 2 | 24 / 19 | 65 / 60 | 17s 49c | intellect 8, stamina 8 |
| 14375 Sanguine Cuffs | 2 | 25 / 20 | 65 / 60 | 13s 22c | spirit 4, stamina 8 |
| 14376 Sanguine Cape | 2 | 22 / 17 | 65 / 60 | 13s 80c | intellect 13 |
| 14377 Sanguine Handwraps | 2 | 26 / 21 | 65 / 60 | 15s 6c | intellect 7, stamina 8 |
| 14378 Sanguine Mantle | 2 | 27 / 22 | 65 / 60 | 24s 94c | intellect 12, stamina 6 |
| 14379 Sanguine Trousers | 2 | 29 / 24 | 65 / 60 | 40s 38c | spirit 15, spellPower 8 |
| 14380 Sanguine Robe | 2 | 28 / 23 | 65 / 60 | 36s 85c | intellect 10, stamina 11 |
| 14397 Resilient Mantle | 2 | 32 / 27 | 65 / 60 | 40s 1c | intellect 18 |
| 14398 Resilient Tunic | 2 | 33 / 28 | 65 / 60 | 58s 89c | intellect 18, spellPower 8 |
| 14399 Resilient Boots | 2 | 31 / 26 | 65 / 60 | 36s 64c | spirit 14, spellPower 3 |
| 14400 Resilient Cape | 2 | 29 / 24 | 65 / 60 | 30s 40c | intellect 13 |
| 14401 Resilient Cap | 2 | 33 / 28 | 65 / 60 | 44s 67c | intellect 17, spirit 6, spellPower 3 |
| 14402 Resilient Bands | 2 | 29 / 24 | 65 / 60 | 20s 95c | spirit 6, stamina 6 |
| 14403 Resilient Handgrips | 2 | 31 / 26 | 65 / 60 | 25s 45c | intellect 8, stamina 5, spellPower 5 |
| 14404 Resilient Leggings | 2 | 33 / 28 | 65 / 60 | 61s 80c | spirit 15, spellPower 8 |
| 14405 Resilient Robe | 2 | 33 / 28 | 65 / 60 | 62s 2c | intellect 18, spellPower 8 |
| 14406 Resilient Cord | 2 | 30 / 25 | 65 / 60 | 23s 38c | intellect 11, spirit 7, spellPower 2 |
| 14407 Stonecloth Vest | 2 | 39 / 34 | 65 / 60 | 1g 6s 66c | spirit 21, stamina 3, spellPower 3 |
| 14408 Stonecloth Boots | 2 | 35 / 30 | 65 / 60 | 56s 88c | spirit 10, stamina 6 |
| 14409 Stonecloth Cape | 2 | 33 / 28 | 65 / 60 | 42s 68c | strength 1, spirit 4, stamina 7 |
| 14410 Stonecloth Circlet | 2 | 38 / 33 | 65 / 60 | 67s 75c | intellect 17, spellPower 7 |
| 14411 Stonecloth Gloves | 2 | 35 / 30 | 65 / 60 | 34s 70c | spirit 10, stamina 6 |
| 14412 Stonecloth Epaulets | 2 | 36 / 31 | 65 / 60 | 57s 47c | intellect 13, stamina 6 |
| 14413 Stonecloth Robe | 2 | 39 / 34 | 65 / 60 | 98s 69c | spirit 21, stamina 3, spellPower 3 |
| 14414 Stonecloth Belt | 2 | 34 / 29 | 65 / 60 | 31s 91c | spirit 7, stamina 7, spellPower 4 |
| 14415 Stonecloth Britches | 2 | 37 / 32 | 65 / 60 | 85s 26c | intellect 6, spirit 15, stamina 4 |
| 14416 Stonecloth Bindings | 2 | 34 / 29 | 65 / 60 | 32s 15c | intellect 7, stamina 6 |
| 14417 Silksand Tunic | 2 | 44 / 39 | 65 / 60 | 1g 47s 21c | intellect 21, spirit 6 |
| 14418 Silksand Boots | 2 | 39 / 34 | 65 / 60 | 77s 45c | spirit 13, stamina 4 |
| 14419 Silksand Bracers | 2 | 38 / 33 | 65 / 60 | 47s 99c | spirit 6, stamina 7 |
| 14420 Silksand Cape | 2 | 38 / 33 | 65 / 60 | 72s 23c | intellect 6, stamina 7 |
| 14421 Silksand Circlet | 2 | 42 / 37 | 65 / 60 | 98s 63c | intellect 9, spirit 10, stamina 6 |
| 14422 Silksand Gloves | 2 | 40 / 35 | 65 / 60 | 56s 58c | spirit 11, stamina 5 |
| 14423 Silksand Shoulder Pads | 2 | 40 / 35 | 65 / 60 | 85s 17c | intellect 18, spirit 4, spellPower 1 |
| 14424 Silksand Legwraps | 2 | 42 / 37 | 65 / 60 | 1g 32s 92c | spirit 13, stamina 9 |
| 14425 Silksand Wraps | 2 | 44 / 39 | 65 / 60 | 1g 55s 60c | intellect 21, spirit 6 |
| 14426 Silksand Girdle | 2 | 39 / 34 | 65 / 60 | 53s 14c | spirit 8, stamina 8 |
| 14427 Windchaser Wraps | 2 | 49 / 44 | 65 / 60 | 1g 14s 6c | spirit 17, stamina 10 |
| 14428 Windchaser Footpads | 2 | 44 / 39 | 65 / 60 | 1g 17s 93c | spirit 13, stamina 2, spellPower 4 |
| 14429 Windchaser Cuffs | 2 | 43 / 38 | 65 / 60 | 66s 10c | intellect 14, spellPower 3 |
| 14430 Windchaser Cloak | 2 | 42 / 37 | 65 / 60 | 92s 17c | intellect 7, spirit 5, stamina 5 |
| 14431 Windchaser Handguards | 2 | 44 / 39 | 65 / 60 | 71s 95c | spirit 14, spellPower 4 |
| 14432 Windchaser Amice | 2 | 45 / 40 | 65 / 60 | 1g 16s 99c | intellect 17, spellPower 5 |
| 14433 Windchaser Woolies | 2 | 46 / 41 | 65 / 60 | 84s 56c | intellect 12, spirit 11, spellPower 6 |
| 14434 Windchaser Robes | 2 | 49 / 44 | 65 / 60 | 1g 8s 83c | spirit 17, stamina 10 |
| 14435 Windchaser Cinch | 2 | 43 / 38 | 65 / 60 | 69s 47c | intellect 9, spirit 10 |
| 14436 Windchaser Coronet | 2 | 46 / 41 | 65 / 60 | 65s 88c | intellect 16, spirit 7, spellPower 5 |
| 14437 Venomshroud Vest | 2 | 54 / 49 | 65 / 60 | 1g 50s 4c | spirit 9, stamina 18 |
| 14438 Venomshroud Boots | 2 | 48 / 43 | 65 / 60 | 77s 41c | intellect 5, stamina 13 |
| 14439 Venomshroud Armguards | 2 | 47 / 42 | 65 / 60 | 54s 52c | intellect 5, spirit 11 |
| 14440 Venomshroud Cape | 2 | 46 / 41 | 65 / 60 | 66s 84c | spirit 7, stamina 7 |
| 14441 Venomshroud Mask | 2 | 50 / 45 | 65 / 60 | 89s 59c | intellect 17, stamina 10 |
| 14442 Venomshroud Mitts | 2 | 49 / 44 | 65 / 60 | 56s 2c | intellect 7, spirit 13 |
| 14443 Venomshroud Mantle | 2 | 49 / 44 | 65 / 60 | 84s 32c | intellect 16, stamina 5 |
| 14444 Venomshroud Leggings | 2 | 52 / 47 | 65 / 60 | 1g 36s 94c | intellect 14, spirit 13 |
| 14445 Venomshroud Silk Robes | 2 | 54 / 49 | 65 / 60 | 1g 54s 41c | spirit 11, stamina 20 |
| 14446 Venomshroud Belt | 2 | 48 / 43 | 65 / 60 | 54s 52c | spirit 8, stamina 10 |
| 14447 Highborne Footpads | 2 | 53 / 48 | 65 / 60 | 1g 10s 2c | intellect 13, stamina 9, spellPower 5 |
| 14448 Highborne Bracelets | 2 | 52 / 47 | 65 / 60 | 69s 44c | intellect 9, stamina 6 |
| 14449 Highborne Crown | 2 | 57 / 52 | 65 / 60 | 1g 26s 57c | intellect 24, spirit 6, spellPower 4 |
| 14450 Highborne Cloak | 2 | 51 / 46 | 65 / 60 | 92s 6c | intellect 9, spirit 4, stamina 4 |
| 14451 Highborne Gloves | 2 | 53 / 48 | 65 / 60 | 69s 21c | intellect 9, spirit 10, critRating 3, spellPower 6 |
| 14452 Highborne Pauldrons | 2 | 54 / 49 | 65 / 60 | 1g 10s 46c | spirit 12, stamina 11 |
| 14453 Highborne Robes | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 17, spirit 15 |
| 14454 Highborne Cord | 2 | 53 / 48 | 65 / 60 | 69s 99c | intellect 13, stamina 9, spellPower 6 |
| 14455 Highborne Padded Armor | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 17, spirit 15 |
| 14456 Elunarian Vest | 2 | 64 / 59 | 65 / 60 | 54s 52c | spirit 21, stamina 12, spellPower 6 |
| 14457 Elunarian Cuffs | 2 | 58 / 53 | 65 / 60 | 94s 70c | spirit 10, stamina 9 |
| 14458 Elunarian Boots | 2 | 60 / 55 | 65 / 60 | 54s 52c | intellect 6, spirit 17 |
| 14459 Elunarian Cloak | 2 | 57 / 52 | 65 / 60 | 1g 34s 98c | strength 2, spirit 11, stamina 6 |
| 14460 Elunarian Diadem | 2 | 63 / 58 | 65 / 60 | 54s 52c | intellect 22, stamina 16 |
| 14461 Elunarian Handgrips | 2 | 62 / 57 | 65 / 60 | 54s 52c | intellect 8, spirit 12, stamina 8 |
| 14462 Elunarian Sarong | 2 | 62 / 57 | 65 / 60 | 54s 52c | intellect 12, spirit 14, stamina 11 |
| 14463 Elunarian Spaulders | 2 | 62 / 57 | 65 / 60 | 54s 52c | intellect 9, spirit 10, stamina 10 |
| 14464 Elunarian Silk Robes | 2 | 64 / 59 | 65 / 60 | 54s 52c | spirit 21, stamina 12, spellPower 6 |
| 14465 Elunarian Belt | 2 | 60 / 55 | 65 / 60 | 54s 52c | intellect 20, spirit 10, spellPower 7 |
| 14559 Prospector's Sash | 2 | 18 / 13 | 65 / 60 | 7s 0c | spirit 6, stamina 9 |
| 14560 Prospector's Boots | 2 | 19 / 14 | 65 / 60 | 12s 11c | spirit 9, stamina 6 |
| 14561 Prospector's Cuffs | 2 | 17 / 12 | 65 / 60 | 6s 13c | agility 7, stamina 4 |
| 14562 Prospector's Chestpiece | 2 | 23 / 18 | 65 / 60 | 26s 0c | agility 11, strength 4, stamina 5 |
| 14563 Prospector's Cloak | 2 | 17 / 12 | 65 / 60 | 6s 89c | strength 3, stamina 7 |
| 14564 Prospector's Mitts | 2 | 19 / 14 | 65 / 60 | 7s 62c | agility 5, strength 7 |
| 14565 Prospector's Woolies | 2 | 21 / 16 | 65 / 60 | 20s 23c | agility 14, strength 2 |
| 14566 Prospector's Pads | 2 | 25 / 20 | 65 / 60 | 25s 27c | spirit 8, stamina 8 |
| 14567 Bristlebark Belt | 2 | 23 / 18 | 65 / 60 | 13s 24c | agility 6, stamina 6 |
| 14568 Bristlebark Boots | 2 | 23 / 18 | 65 / 60 | 19s 94c | agility 8, stamina 5 |
| 14569 Bristlebark Bindings | 2 | 22 / 17 | 65 / 60 | 11s 81c | agility 6, strength 4 |
| 14570 Bristlebark Blouse | 2 | 28 / 23 | 65 / 60 | 46s 76c | agility 10, stamina 8 |
| 14571 Bristlebark Cape | 2 | 21 / 16 | 65 / 60 | 12s 41c | agility 9 |
| 14572 Bristlebark Gloves | 2 | 24 / 19 | 65 / 60 | 15s 24c | agility 6, strength 6 |
| 14573 Bristlebark Amice | 2 | 27 / 22 | 65 / 60 | 32s 23c | agility 9, strength 5 |
| 14574 Bristlebark Britches | 2 | 26 / 21 | 65 / 60 | 39s 20c | agility 13, spirit 5 |
| 14578 Dokebi Cord | 2 | 29 / 24 | 65 / 60 | 24s 59c | strength 2, intellect 7, spirit 10 |
| 14579 Dokebi Boots | 2 | 31 / 26 | 65 / 60 | 44s 79c | spirit 5, stamina 9 |
| 14580 Dokebi Bracers | 2 | 27 / 22 | 65 / 60 | 20s 47c | intellect 6, spirit 8 |
| 14581 Dokebi Chestguard | 2 | 33 / 28 | 65 / 60 | 72s 82c | spirit 8, stamina 13 |
| 14582 Dokebi Cape | 2 | 28 / 23 | 65 / 60 | 27s 23c | intellect 3, stamina 8 |
| 14583 Dokebi Gloves | 2 | 32 / 27 | 65 / 60 | 33s 35c | intellect 8, stamina 8 |
| 14584 Dokebi Hat | 2 | 35 / 30 | 65 / 60 | 66s 83c | strength 5, intellect 13, spirit 6 |
| 14585 Dokebi Leggings | 2 | 32 / 27 | 65 / 60 | 67s 20c | strength 4, intellect 9, spirit 11 |
| 14587 Dokebi Mantle | 2 | 32 / 27 | 65 / 60 | 50s 77c | strength 3, spirit 7, stamina 8 |
| 14588 Hawkeye's Cord | 2 | 36 / 31 | 65 / 60 | 49s 74c | agility 6, strength 4, stamina 6 |
| 14589 Hawkeye's Shoes | 2 | 37 / 32 | 65 / 60 | 82s 37c | agility 10, stamina 3 |
| 14590 Hawkeye's Bracers | 2 | 35 / 30 | 65 / 60 | 45s 55c | agility 6, strength 4 |
| 14591 Hawkeye's Helm | 2 | 40 / 35 | 65 / 60 | 1g 4s 52c | agility 11, strength 4, stamina 8 |
| 14592 Hawkeye's Tunic | 2 | 40 / 35 | 65 / 60 | 1g 39s 87c | agility 12, stamina 8 |
| 14593 Hawkeye's Cloak | 2 | 35 / 30 | 65 / 60 | 55s 26c | agility 7, strength 3 |
| 14594 Hawkeye's Gloves | 2 | 37 / 32 | 65 / 60 | 55s 92c | agility 8, stamina 7 |
| 14595 Hawkeye's Breeches | 2 | 38 / 33 | 65 / 60 | 1g 12s 52c | agility 15, stamina 3 |
| 14596 Hawkeye's Epaulets | 2 | 38 / 33 | 65 / 60 | 84s 72c | agility 10, stamina 5 |
| 14598 Warden's Waistband | 2 | 40 / 35 | 65 / 60 | 66s 38c | agility 8, spirit 4, stamina 6 |
| 14599 Warden's Footpads | 2 | 42 / 37 | 65 / 60 | 1g 16s 58c | strength 3, intellect 7, spirit 9 |
| 14600 Warden's Wristbands | 2 | 40 / 35 | 65 / 60 | 66s 89c | agility 4, intellect 11 |
| 14601 Warden's Wraps | 2 | 44 / 39 | 65 / 60 | 1g 82s 68c | agility 12, stamina 12 |
| 14602 Warden's Cloak | 2 | 39 / 34 | 65 / 60 | 74s 88c | strength 4, spirit 4, stamina 5 |
| 14603 Warden's Mantle | 2 | 41 / 36 | 65 / 60 | 1g 9s 59c | intellect 12, spirit 5, stamina 5 |
| 14604 Warden's Wizard Hat | 2 | 45 / 40 | 65 / 60 | 1g 49s 66c | agility 13, intellect 3, stamina 11 |
| 14605 Warden's Woolies | 2 | 43 / 38 | 65 / 60 | 1g 71s 70c | intellect 13, stamina 12 |
| 14606 Warden's Gloves | 2 | 41 / 36 | 65 / 60 | 73s 88c | intellect 5, spirit 14 |
| 14607 Hawkeye's Buckler | 2 | 37 / 32 | 65 / 60 | 1g 39s 53c | strength 5, intellect 6 |
| 14608 Dokebi Buckler | 2 | 31 / 26 | 65 / 60 | 79s 6c | intellect 8, stamina 5 |
| 14652 Scorpashi Sash | 2 | 45 / 40 | 65 / 60 | 1g 5s 40c | agility 10, strength 4, stamina 7 |
| 14653 Scorpashi Slippers | 2 | 46 / 41 | 65 / 60 | 85s 68c | agility 13, stamina 3 |
| 14654 Scorpashi Wristbands | 2 | 44 / 39 | 65 / 60 | 98s 28c | agility 6, intellect 1, stamina 7 |
| 14655 Scorpashi Breastplate | 2 | 49 / 44 | 65 / 60 | 1g 29s 91c | agility 17, spirit 4, stamina 8 |
| 14656 Scorpashi Cape | 2 | 44 / 39 | 65 / 60 | 1g 7s 50c | agility 5, strength 2, stamina 7 |
| 14657 Scorpashi Gloves | 2 | 46 / 41 | 65 / 60 | 54s 52c | agility 4, spirit 13 |
| 14658 Scorpashi Skullcap | 2 | 49 / 44 | 65 / 60 | 98s 56c | agility 14, strength 3, stamina 13 |
| 14659 Scorpashi Leggings | 2 | 47 / 42 | 65 / 60 | 1g 17s 28c | agility 15, stamina 10 |
| 14660 Scorpashi Shoulder Pads | 2 | 47 / 42 | 65 / 60 | 88s 29c | agility 7, strength 6, stamina 10 |
| 14661 Keeper's Cord | 2 | 49 / 44 | 65 / 60 | 68s 26c | strength 6, intellect 7, spirit 9 |
| 14662 Keeper's Hooves | 2 | 51 / 46 | 65 / 60 | 1g 17s 67c | agility 12, strength 3, stamina 6 |
| 14663 Keeper's Bindings | 2 | 48 / 43 | 65 / 60 | 64s 27c | spirit 5, stamina 9 |
| 14664 Keeper's Armor | 2 | 54 / 49 | 65 / 60 | 94s 12c | agility 5, spirit 18, stamina 9 |
| 14665 Keeper's Cloak | 2 | 48 / 43 | 65 / 60 | 77s 68c | intellect 12, stamina 3 |
| 14666 Keeper's Gloves | 2 | 51 / 46 | 65 / 60 | 79s 59c | intellect 10, spirit 10 |
| 14667 Keeper's Wreath | 2 | 53 / 48 | 65 / 60 | 1g 34s 63c | intellect 9, spirit 16, stamina 10 |
| 14668 Keeper's Woolies | 2 | 52 / 47 | 65 / 60 | 1g 69s 96c | agility 19, spirit 3, stamina 7 |
| 14669 Keeper's Mantle | 2 | 51 / 46 | 65 / 60 | 1g 20s 68c | intellect 15, stamina 6 |
| 14670 Pridelord Armor | 2 | 59 / 54 | 65 / 60 | 1g 69s 97c | agility 24, stamina 5 |
| 14671 Pridelord Boots | 2 | 56 / 51 | 65 / 60 | 1g 62s 66c | strength 4, spirit 7, stamina 14 |
| 14672 Pridelord Bands | 2 | 53 / 48 | 65 / 60 | 91s 37c | agility 10, strength 5, stamina 3 |
| 14673 Pridelord Cape | 2 | 52 / 47 | 65 / 60 | 1g 3s 80c | agility 9, strength 3, stamina 5 |
| 14674 Pridelord Girdle | 2 | 55 / 50 | 65 / 60 | 1g 3s 38c | agility 12, strength 4, stamina 8 |
| 14675 Pridelord Gloves | 2 | 56 / 51 | 65 / 60 | 1g 2s 28c | agility 12, strength 7, stamina 8 |
| 14676 Pridelord Halo | 2 | 58 / 53 | 65 / 60 | 1g 73s 1c | agility 17, spirit 6, stamina 14 |
| 14677 Pridelord Pants | 2 | 58 / 53 | 65 / 60 | 1g 15s 78c | agility 23, strength 3, stamina 4 |
| 14678 Pridelord Pauldrons | 2 | 57 / 52 | 65 / 60 | 1g 64s 45c | agility 16, spirit 4, stamina 2 |
| 14680 Indomitable Vest | 2 | 64 / 59 | 65 / 60 | 1g 81s 71c | intellect 9, spirit 23, stamina 5 |
| 14681 Indomitable Boots | 2 | 62 / 57 | 65 / 60 | 54s 52c | agility 16, spirit 5, stamina 6 |
| 14682 Indomitable Armguards | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 13, spirit 5 |
| 14683 Indomitable Cloak | 2 | 59 / 54 | 65 / 60 | 54s 52c | spirit 13, stamina 3 |
| 14684 Indomitable Belt | 2 | 60 / 55 | 65 / 60 | 54s 52c | intellect 18, stamina 6 |
| 14685 Indomitable Gauntlets | 2 | 62 / 57 | 65 / 60 | 54s 52c | intellect 15, stamina 13 |
| 14686 Indomitable Headdress | 2 | 63 / 58 | 65 / 60 | 54s 52c | intellect 13, spirit 18, stamina 9 |
| 14687 Indomitable Leggings | 2 | 62 / 57 | 65 / 60 | 1g 81s 48c | intellect 19, spirit 7, stamina 15 |
| 14688 Indomitable Epaulets | 2 | 61 / 56 | 65 / 60 | 54s 52c | intellect 19, spirit 5 |
| 14722 War Paint Anklewraps | 2 | 17 / 12 | 65 / 60 | 10s 61c | strength 6, stamina 6 |
| 14723 War Paint Bindings | 2 | 17 / 12 | 65 / 60 | 7s 25c | stamina 9 |
| 14724 War Paint Cloak | 2 | 16 / 11 | 65 / 60 | 6s 33c | agility 4, strength 4, stamina 4 |
| 14725 War Paint Waistband | 2 | 17 / 12 | 65 / 60 | 7s 30c | strength 10 |
| 14726 War Paint Gloves | 2 | 18 / 13 | 65 / 60 | 8s 43c | strength 9, stamina 3 |
| 14727 War Paint Legguards | 2 | 19 / 14 | 65 / 60 | 19s 46c | agility 2, strength 7, stamina 9 |
| 14729 War Paint Shield | 2 | 20 / 15 | 65 / 60 | 21s 76c | strength 5, spirit 5 |
| 14730 War Paint Chestpiece | 2 | 23 / 18 | 65 / 60 | 30s 60c | strength 10, stamina 7 |
| 14742 Hulking Boots | 2 | 24 / 19 | 65 / 60 | 27s 96c | strength 6, stamina 6 |
| 14743 Hulking Bands | 2 | 22 / 17 | 65 / 60 | 14s 59c | spirit 5, stamina 7 |
| 14744 Hulking Chestguard | 2 | 28 / 23 | 65 / 60 | 57s 76c | strength 7, stamina 11 |
| 14745 Hulking Cloak | 2 | 20 / 15 | 65 / 60 | 11s 11c | strength 3, stamina 8 |
| 14746 Hulking Belt | 2 | 22 / 17 | 65 / 60 | 14s 74c | strength 10 |
| 14747 Hulking Gauntlets | 2 | 23 / 18 | 65 / 60 | 16s 72c | agility 3, strength 8, stamina 2 |
| 14748 Hulking Leggings | 2 | 25 / 20 | 65 / 60 | 38s 77c | agility 4, strength 11 |
| 14749 Hulking Spaulders | 2 | 26 / 21 | 65 / 60 | 33s 13c | strength 10, spirit 5 |
| 14750 Slayer's Cuffs | 2 | 28 / 23 | 65 / 60 | 26s 71c | strength 5, stamina 5 |
| 14751 Slayer's Surcoat | 2 | 33 / 28 | 65 / 60 | 86s 36c | agility 3, strength 11, stamina 5 |
| 14752 Slayer's Cape | 2 | 27 / 22 | 65 / 60 | 24s 47c | strength 6, stamina 4 |
| 14753 Slayer's Skullcap | 2 | 33 / 28 | 65 / 60 | 65s 26c | agility 3, strength 9, stamina 7 |
| 14754 Slayer's Gloves | 2 | 29 / 24 | 65 / 60 | 29s 83c | spirit 7, stamina 8 |
| 14755 Slayer's Sash | 2 | 28 / 23 | 65 / 60 | 27s 96c | strength 7, stamina 5 |
| 14756 Slayer's Slippers | 2 | 29 / 24 | 65 / 60 | 46s 50c | strength 8, spirit 5 |
| 14757 Slayer's Pants | 2 | 32 / 27 | 65 / 60 | 82s 46c | strength 13, spirit 1, stamina 4 |
| 14758 Slayer's Shoulderguards | 2 | 31 / 26 | 65 / 60 | 56s 68c | strength 5, stamina 9 |
| 14759 Enduring Bracers | 2 | 34 / 29 | 65 / 60 | 50s 25c | agility 2, strength 4, stamina 6 |
| 14760 Enduring Breastplate | 2 | 39 / 34 | 65 / 60 | 1g 56s 59c | strength 12, spirit 3, stamina 7 |
| 14761 Enduring Belt | 2 | 34 / 29 | 65 / 60 | 50s 62c | strength 8, stamina 4 |
| 14762 Enduring Boots | 2 | 37 / 32 | 65 / 60 | 1g 1s 87c | strength 5, spirit 1, stamina 9 |
| 14763 Enduring Cape | 2 | 32 / 27 | 65 / 60 | 42s 13c | agility 2, strength 2, stamina 7 |
| 14764 Enduring Gauntlets | 2 | 35 / 30 | 65 / 60 | 56s 27c | agility 3, strength 7, stamina 5 |
| 14765 Enduring Circlet | 2 | 38 / 33 | 65 / 60 | 1g 10s 70c | agility 3, strength 6, stamina 12 |
| 14766 Enduring Breeches | 2 | 37 / 32 | 65 / 60 | 1g 37s 15c | agility 8, strength 8, stamina 6 |
| 14767 Enduring Pauldrons | 2 | 38 / 33 | 65 / 60 | 1g 11s 97c | strength 8, stamina 7 |
| 14768 Ravager's Armor | 2 | 44 / 39 | 65 / 60 | 2g 14s 17c | agility 4, strength 4, spirit 10, stamina 10 |
| 14769 Ravager's Sandals | 2 | 42 / 37 | 65 / 60 | 1g 38s 86c | strength 4, spirit 4, stamina 10 |
| 14770 Ravager's Armguards | 2 | 40 / 35 | 65 / 60 | 79s 32c | agility 4, strength 7 |
| 14771 Ravager's Cloak | 2 | 39 / 34 | 65 / 60 | 75s 75c | strength 2, spirit 2, stamina 9 |
| 14772 Ravager's Handwraps | 2 | 40 / 35 | 65 / 60 | 82s 12c | strength 9, stamina 6 |
| 14773 Ravager's Cord | 2 | 39 / 34 | 65 / 60 | 76s 32c | agility 4, strength 6, stamina 8 |
| 14774 Ravager's Crown | 2 | 43 / 38 | 65 / 60 | 1g 56s 31c | strength 7, stamina 15 |
| 14775 Ravager's Woolies | 2 | 43 / 38 | 65 / 60 | 2g 9s 19c | strength 9, spirit 9, stamina 10 |
| 14776 Ravager's Mantle | 2 | 43 / 38 | 65 / 60 | 1g 58s 17c | strength 8, spirit 3, stamina 6 |
| 14777 Ravager's Shield | 2 | 44 / 39 | 65 / 60 | 2g 42s 76c | strength 3, intellect 7, spirit 6 |
| 14778 Khan's Bindings | 2 | 45 / 40 | 65 / 60 | 1g 23s 33c | strength 6, spirit 5, stamina 5 |
| 14779 Khan's Chestpiece | 2 | 49 / 44 | 65 / 60 | 1g 66s 85c | spirit 10, stamina 17 |
| 14780 Khan's Buckler | 2 | 49 / 44 | 65 / 60 | 89s 31c | agility 3, intellect 9, stamina 5 |
| 14781 Khan's Cloak | 2 | 44 / 39 | 65 / 60 | 1g 15s 45c | strength 4, spirit 1, stamina 8 |
| 14782 Khan's Gloves | 2 | 45 / 40 | 65 / 60 | 1g 25s 12c | intellect 4, spirit 7, stamina 10 |
| 14783 Khan's Belt | 2 | 46 / 41 | 65 / 60 | 67s 81c | intellect 12, stamina 7 |
| 14784 Khan's Greaves | 2 | 46 / 41 | 65 / 60 | 1g 2s 53c | intellect 5, stamina 12 |
| 14785 Khan's Helmet | 2 | 48 / 43 | 65 / 60 | 1g 19s 49c | agility 7, intellect 16, spirit 3 |
| 14786 Khan's Legguards | 2 | 47 / 42 | 65 / 60 | 1g 48s 2c | agility 11, spirit 5, stamina 14 |
| 14787 Khan's Mantle | 2 | 47 / 42 | 65 / 60 | 1g 4s 5c | agility 12, spirit 5 |
| 14788 Protector Armguards | 2 | 49 / 44 | 65 / 60 | 80s 11c | spirit 3, stamina 11 |
| 14789 Protector Breastplate | 2 | 54 / 49 | 65 / 60 | 1g 9s 64c | strength 4, spirit 4, stamina 21 |
| 14790 Protector Buckler | 2 | 54 / 49 | 65 / 60 | 1g 17s 38c | agility 3, intellect 10, spirit 5 |
| 14791 Protector Cape | 2 | 48 / 43 | 65 / 60 | 75s 71c | agility 2, strength 4, stamina 9 |
| 14792 Protector Gauntlets | 2 | 50 / 45 | 65 / 60 | 87s 0c | agility 4, spirit 15 |
| 14793 Protector Waistband | 2 | 50 / 45 | 65 / 60 | 87s 32c | agility 10, spirit 4, stamina 10 |
| 14794 Protector Ankleguards | 2 | 50 / 45 | 65 / 60 | 1g 32s 5c | intellect 8, spirit 8, stamina 8 |
| 14795 Protector Helm | 2 | 53 / 48 | 65 / 60 | 1g 58s 64c | spirit 7, stamina 20 |
| 14796 Protector Legguards | 2 | 53 / 48 | 65 / 60 | 1g 6s 15c | spirit 21, stamina 6 |
| 14797 Protector Pads | 2 | 51 / 46 | 65 / 60 | 1g 42s 84c | spirit 7, stamina 11 |
| 14798 Bloodlust Breastplate | 2 | 59 / 54 | 65 / 60 | 2g 0s 31c | agility 8, strength 9, stamina 20 |
| 14799 Bloodlust Boots | 2 | 58 / 53 | 65 / 60 | 1g 8s 18c | strength 4, spirit 14, stamina 9 |
| 14800 Bloodlust Buckler | 2 | 59 / 54 | 65 / 60 | 2g 15s 22c | intellect 7, spirit 11 |
| 14801 Bloodlust Cape | 2 | 52 / 47 | 65 / 60 | 1g 1s 96c | strength 9, stamina 6 |
| 14802 Bloodlust Gauntlets | 2 | 55 / 50 | 65 / 60 | 1g 21s 87c | agility 7, strength 7, stamina 12 |
| 14803 Bloodlust Belt | 2 | 55 / 50 | 65 / 60 | 1g 13s 60c | intellect 12, spirit 9 |
| 14804 Bloodlust Helm | 2 | 58 / 53 | 65 / 60 | 1g 1s 85c | intellect 16, spirit 14 |
| 14805 Bloodlust Britches | 2 | 57 / 52 | 65 / 60 | 1g 28s 61c | intellect 7, spirit 14, stamina 15 |
| 14806 Bloodlust Epaulets | 2 | 57 / 52 | 65 / 60 | 97s 26c | intellect 15, stamina 9 |
| 14807 Bloodlust Bracelets | 2 | 53 / 48 | 65 / 60 | 1g 2s 65c | agility 11, spirit 5 |
| 14808 Warstrike Belt | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 17, spirit 5, stamina 4 |
| 14809 Warstrike Sabatons | 2 | 62 / 57 | 65 / 60 | 54s 52c | agility 6, spirit 4, stamina 16 |
| 14810 Warstrike Armsplints | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 3, spirit 14 |
| 14811 Warstrike Chestguard | 2 | 64 / 59 | 65 / 60 | 2g 16s 44c | strength 3, spirit 23, stamina 10 |
| 14812 Warstrike Buckler | 2 | 64 / 59 | 65 / 60 | 2g 31s 71c | spirit 15, stamina 3 |
| 14813 Warstrike Cape | 2 | 57 / 52 | 65 / 60 | 1g 32s 52c | agility 3, strength 7, stamina 10 |
| 14814 Warstrike Helmet | 2 | 63 / 58 | 65 / 60 | 54s 52c | agility 10, intellect 3, stamina 23 |
| 14815 Warstrike Gauntlets | 2 | 62 / 57 | 65 / 60 | 54s 52c | intellect 9, spirit 10, stamina 11 |
| 14816 Warstrike Legguards | 2 | 62 / 57 | 65 / 60 | 2g 14s 61c | intellect 3, spirit 22, stamina 10 |
| 14817 Warstrike Shoulder Pads | 2 | 62 / 57 | 65 / 60 | 54s 52c | intellect 17, stamina 8 |
| 14821 Symbolic Breastplate | 2 | 43 / 40 | 65 / 60 | 2g 31s 46c | strength 14, stamina 9 |
| 14825 Symbolic Crest | 2 | 43 / 38 | 65 / 60 | 2g 14s 89c | strength 4, spirit 4, stamina 7 |
| 14826 Symbolic Gauntlets | 2 | 41 / 40 | 65 / 60 | 1g 1s 71c | strength 9, stamina 6 |
| 14827 Symbolic Belt | 2 | 41 / 40 | 65 / 60 | 1g 2s 9c | agility 3, strength 9 |
| 14828 Symbolic Greaves | 2 | 42 / 40 | 65 / 60 | 1g 64s 76c | strength 9, spirit 4, stamina 6 |
| 14829 Symbolic Legplates | 2 | 42 / 40 | 65 / 60 | 2g 20s 93c | agility 6, strength 15 |
| 14830 Symbolic Pauldrons | 2 | 42 / 40 | 65 / 60 | 1g 66s 1c | spirit 5, stamina 11 |
| 14831 Symbolic Crown | 2 | 43 / 40 | 65 / 60 | 1g 79s 94c | spirit 5, stamina 16 |
| 14832 Symbolic Vambraces | 2 | 41 / 40 | 65 / 60 | 1g 4s 2c | spirit 5, stamina 8 |
| 14833 Tyrant's Gauntlets | 2 | 44 / 40 | 65 / 60 | 1g 31s 52c | strength 12, spirit 4 |
| 14834 Tyrant's Armguards | 2 | 43 / 40 | 65 / 60 | 1g 22s 23c | strength 4, spirit 4, stamina 7 |
| 14835 Tyrant's Chestpiece | 2 | 48 / 43 | 65 / 60 | 89s 61c | agility 3, strength 16, stamina 7 |
| 14838 Tyrant's Belt | 2 | 43 / 40 | 65 / 60 | 1g 27s 26c | strength 10, spirit 3 |
| 14839 Tyrant's Greaves | 2 | 44 / 40 | 65 / 60 | 2g 5s 32c | agility 4, strength 8, stamina 8 |
| 14840 Tyrant's Legplates | 2 | 47 / 42 | 65 / 60 | 1g 73s 37c | strength 19, spirit 4 |
| 14841 Tyrant's Epaulets | 2 | 44 / 40 | 65 / 60 | 1g 87s 10c | agility 4, stamina 12 |
| 14842 Tyrant's Shield | 2 | 48 / 43 | 65 / 60 | 1g 56s 4c | strength 9, stamina 5 |
| 14843 Tyrant's Helm | 2 | 46 / 41 | 65 / 60 | 1g 9s 96c | agility 4, strength 5, stamina 16 |
| 14844 Sunscale Chestguard | 2 | 54 / 49 | 65 / 60 | 1g 25s 47c | spirit 6, stamina 21 |
| 14846 Sunscale Gauntlets | 2 | 50 / 45 | 65 / 60 | 99s 77c | agility 3, strength 12, stamina 7 |
| 14847 Sunscale Belt | 2 | 49 / 44 | 65 / 60 | 93s 60c | strength 10, stamina 5 |
| 14848 Sunscale Sabatons | 2 | 50 / 45 | 65 / 60 | 1g 49s 65c | agility 3, spirit 5, stamina 14 |
| 14849 Sunscale Helmet | 2 | 53 / 48 | 65 / 60 | 90s 30c | agility 6, strength 16, stamina 12 |
| 14850 Sunscale Legplates | 2 | 52 / 47 | 65 / 60 | 1g 14s 22c | agility 3, strength 19, stamina 7 |
| 14851 Sunscale Spaulders | 2 | 51 / 46 | 65 / 60 | 1g 61s 93c | agility 5, spirit 4, stamina 13 |
| 14852 Sunscale Shield | 2 | 54 / 49 | 65 / 60 | 1g 21s 38c | strength 5, spirit 3, stamina 10 |
| 14853 Sunscale Wristguards | 2 | 48 / 43 | 65 / 60 | 91s 83c | strength 6, intellect 2, stamina 8 |
| 14854 Vanguard Breastplate | 2 | 59 / 54 | 65 / 60 | 2g 36s 32c | agility 6, spirit 7, stamina 22 |
| 14855 Vanguard Gauntlets | 2 | 55 / 50 | 65 / 60 | 1g 43s 5c | agility 9, spirit 6, stamina 12 |
| 14856 Vanguard Girdle | 2 | 54 / 49 | 65 / 60 | 1g 35s 44c | spirit 9, stamina 8 |
| 14857 Vanguard Sabatons | 2 | 54 / 49 | 65 / 60 | 1g 1s 16c | agility 3, strength 8, stamina 13 |
| 14858 Vanguard Headdress | 2 | 58 / 53 | 65 / 60 | 1g 28s 17c | strength 10, stamina 21 |
| 14859 Vanguard Legplates | 2 | 57 / 52 | 65 / 60 | 1g 62s 10c | spirit 21, stamina 10 |
| 14860 Vanguard Pauldrons | 2 | 56 / 51 | 65 / 60 | 1g 14s 88c | agility 8, spirit 12, stamina 8 |
| 14861 Vanguard Vambraces | 2 | 52 / 47 | 65 / 60 | 1g 11s 0c | spirit 4, stamina 11 |
| 14862 Warleader's Breastplate | 2 | 63 / 58 | 65 / 60 | 2g 40s 73c | strength 8, stamina 25 |
| 14863 Warleader's Gauntlets | 2 | 60 / 55 | 65 / 60 | 54s 52c | strength 17, stamina 6 |
| 14864 Warleader's Belt | 2 | 59 / 54 | 65 / 60 | 54s 52c | strength 6, spirit 6, stamina 10 |
| 14865 Warleader's Greaves | 2 | 60 / 55 | 65 / 60 | 1g 74s 94c | spirit 8, stamina 16 |
| 14866 Warleader's Crown | 2 | 62 / 57 | 65 / 60 | 1g 80s 52c | strength 18, spirit 5, stamina 16 |
| 14867 Warleader's Leggings | 2 | 62 / 57 | 65 / 60 | 2g 42s 7c | agility 7, strength 15, stamina 18 |
| 14868 Warleader's Shoulders | 2 | 61 / 56 | 65 / 60 | 1g 84s 27c | strength 6, stamina 17 |
| 14869 Warleader's Bracers | 2 | 58 / 53 | 65 / 60 | 1g 66s 70c | strength 2, stamina 13 |
| 14895 Saltstone Surcoat | 2 | 41 / 40 | 65 / 60 | 57s 39c |  |
| 14896 Saltstone Sabatons | 2 | 40 / 40 | 65 / 60 | 54s 52c |  |
| 14897 Saltstone Gauntlets | 2 | 40 / 40 | 65 / 60 | 54s 52c |  |
| 14898 Saltstone Girdle | 2 | 40 / 40 | 65 / 60 | 54s 52c |  |
| 14899 Saltstone Helm | 2 | 41 / 40 | 65 / 60 | 54s 52c |  |
| 14900 Saltstone Legplates | 2 | 40 / 40 | 65 / 60 | 54s 52c |  |
| 14901 Saltstone Shoulder Pads | 2 | 41 / 40 | 65 / 60 | 54s 52c |  |
| 14902 Saltstone Shield | 2 | 41 / 36 | 65 / 60 | 1g 87s 7c |  |
| 14903 Saltstone Armsplints | 2 | 40 / 40 | 65 / 60 | 54s 52c |  |
| 14904 Brutish Breastplate | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14905 Brutish Gauntlets | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14906 Brutish Belt | 2 | 44 / 40 | 65 / 60 | 54s 52c |  |
| 14907 Brutish Helmet | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14908 Brutish Legguards | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14909 Brutish Shoulders | 2 | 45 / 40 | 65 / 60 | 57s 20c |  |
| 14910 Brutish Armguards | 2 | 44 / 40 | 65 / 60 | 54s 52c |  |
| 14911 Brutish Boots | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14912 Brutish Shield | 2 | 50 / 45 | 65 / 60 | 95s 20c |  |
| 14913 Jade Greaves | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14914 Jade Bracers | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14915 Jade Breastplate | 2 | 53 / 48 | 65 / 60 | 1g 68s 72c |  |
| 14916 Jade Deflector | 2 | 53 / 48 | 65 / 60 | 1g 7s 84c |  |
| 14917 Jade Gauntlets | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 14918 Jade Belt | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14919 Jade Circlet | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14920 Jade Legplates | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14921 Jade Epaulets | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14922 Lofty Sabatons | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 14923 Lofty Armguards | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14924 Lofty Breastplate | 2 | 57 / 52 | 65 / 60 | 2g 4s 63c |  |
| 14925 Lofty Helm | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14926 Lofty Gauntlets | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 14927 Lofty Belt | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14928 Lofty Legguards | 2 | 55 / 50 | 65 / 60 | 1g 84s 83c |  |
| 14929 Lofty Shoulder Pads | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 14930 Lofty Shield | 2 | 57 / 52 | 65 / 60 | 1g 43s 44c |  |
| 14931 Heroic Armor | 2 | 62 / 57 | 65 / 60 | 2g 52s 21c |  |
| 14932 Heroic Greaves | 2 | 58 / 53 | 65 / 60 | 1g 71s 53c |  |
| 14933 Heroic Gauntlets | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 14934 Heroic Girdle | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14935 Heroic Skullcap | 2 | 60 / 55 | 65 / 60 | 1g 73s 1c |  |
| 14936 Heroic Legplates | 2 | 61 / 56 | 65 / 60 | 2g 35s 23c |  |
| 14937 Heroic Pauldrons | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 14938 Heroic Bracers | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14939 Warbringer's Chestguard | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14940 Warbringer's Sabatons  | 2 | 43 / 40 | 65 / 60 | 54s 52c |  |
| 14941 Warbringer's Armsplints | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 14942 Warbringer's Gauntlets | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 14943 Warbringer's Belt | 2 | 42 / 40 | 65 / 60 | 54s 52c |  |
| 14944 Warbringer's Crown | 2 | 45 / 40 | 65 / 60 | 56s 13c |  |
| 14945 Warbringer's Legguards | 2 | 45 / 40 | 65 / 60 | 75s 27c |  |
| 14946 Warbringer's Spaulders | 2 | 43 / 40 | 65 / 60 | 54s 52c |  |
| 14947 Warbringer's Shield | 2 | 46 / 41 | 65 / 60 | 1g 39s 98c |  |
| 14948 Bloodforged Chestpiece | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14949 Bloodforged Gauntlets | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14950 Bloodforged Belt | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 14951 Bloodforged Sabatons | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14952 Bloodforged Helmet | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 14953 Bloodforged Legplates | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14954 Bloodforged Shield | 2 | 51 / 46 | 65 / 60 | 95s 22c |  |
| 14955 Bloodforged Shoulder Pads | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 14956 Bloodforged Bindings | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 14957 High Chief's Sabatons | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14958 High Chief's Armor | 2 | 56 / 51 | 65 / 60 | 1g 88s 69c |  |
| 14959 High Chief's Gauntlets | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 14960 High Chief's Belt | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 14961 High Chief's Crown | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14962 High Chief's Legguards | 2 | 54 / 49 | 65 / 60 | 1g 70s 49c |  |
| 14963 High Chief's Pauldrons | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 14964 High Chief's Shield | 2 | 56 / 51 | 65 / 60 | 1g 35s 88c |  |
| 14965 High Chief's Bindings | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 14966 Glorious Breastplate | 2 | 61 / 56 | 65 / 60 | 2g 50s 70c |  |
| 14967 Glorious Gauntlets | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14968 Glorious Belt | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14969 Glorious Headdress | 2 | 59 / 54 | 65 / 60 | 1g 78s 18c |  |
| 14970 Glorious Legplates | 2 | 58 / 53 | 65 / 60 | 2g 27s 48c |  |
| 14971 Glorious Shoulder Pads | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 14972 Glorious Sabatons | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 14973 Glorious Shield | 2 | 60 / 55 | 65 / 60 | 2g 31s 75c |  |
| 14974 Glorious Bindings | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 14976 Exalted Gauntlets | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 14977 Exalted Girdle | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 14978 Exalted Sabatons | 2 | 63 / 58 | 65 / 60 | 1g 82s 28c |  |
| 14979 Exalted Helmet | 2 | 64 / 59 | 65 / 60 | 1g 85s 43c |  |
| 14980 Exalted Legplates | 2 | 63 / 58 | 65 / 60 | 2g 52s 4c |  |
| 14981 Exalted Epaulets | 2 | 62 / 57 | 65 / 60 | 1g 86s 81c |  |
| 14983 Exalted Armsplints | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 15009 Primal Leggings | 2 | 11 / 6 | 65 / 60 | 4s 6c |  |
| 15010 Primal Wraps | 2 | 11 / 6 | 65 / 60 | 4s 8c |  |
| 15011 Lupine Cord | 2 | 15 / 10 | 65 / 60 | 4s 60c |  |
| 15012 Lupine Slippers | 2 | 16 / 11 | 65 / 60 | 7s 40c |  |
| 15014 Lupine Buckler | 2 | 17 / 12 | 65 / 60 | 14s 64c |  |
| 15016 Lupine Handwraps | 2 | 16 / 11 | 65 / 60 | 5s 1c |  |
| 15017 Lupine Leggings | 2 | 19 / 14 | 65 / 60 | 15s 30c |  |
| 15018 Lupine Vest | 2 | 20 / 15 | 65 / 60 | 17s 66c |  |
| 15105 Staff of Noh'Orahil | 2 | 40 / 35 | 65 / 60 | 67s 94c | intellect 9, stamina 5, spellPower 24 |
| 15106 Staff of Dar'Orahil | 2 | 40 / 35 | 65 / 60 | 67s 34c | intellect 9, stamina 5, spellPower 24 |
| 15109 Staff of Soran'ruk | 2 | 25 / 20 | 65 / 60 | 83s 62c | spellPower 33 |
| 15110 Rigid Belt | 2 | 20 / 15 | 65 / 60 | 8s 80c |  |
| 15111 Rigid Moccasins | 2 | 21 / 16 | 65 / 60 | 15s 23c |  |
| 15112 Rigid Bracelets | 2 | 20 / 15 | 65 / 60 | 8s 86c |  |
| 15113 Rigid Buckler | 2 | 23 / 18 | 65 / 60 | 34s 3c |  |
| 15114 Rigid Cape | 2 | 19 / 14 | 65 / 60 | 9s 32c |  |
| 15115 Rigid Gloves | 2 | 22 / 17 | 65 / 60 | 11s 85c |  |
| 15116 Rigid Shoulders | 2 | 26 / 21 | 65 / 60 | 29s 9c |  |
| 15117 Rigid Leggings | 2 | 24 / 19 | 65 / 60 | 30s 48c |  |
| 15118 Rigid Tunic | 2 | 26 / 21 | 65 / 60 | 39s 7c |  |
| 15119 Highborne Pants | 2 | 56 / 51 | 65 / 60 | 1g 71s 4c | intellect 13, spirit 10, spellPower 11 |
| 15120 Robust Girdle | 2 | 26 / 21 | 65 / 60 | 19s 68c |  |
| 15121 Robust Boots | 2 | 28 / 23 | 65 / 60 | 35s 84c |  |
| 15122 Robust Bracers | 2 | 25 / 20 | 65 / 60 | 17s 54c |  |
| 15123 Robust Buckler | 2 | 28 / 23 | 65 / 60 | 61s 60c |  |
| 15124 Robust Cloak | 2 | 25 / 20 | 65 / 60 | 21s 19c |  |
| 15125 Robust Gloves | 2 | 29 / 24 | 65 / 60 | 24s 78c |  |
| 15126 Robust Leggings | 2 | 29 / 24 | 65 / 60 | 49s 74c |  |
| 15127 Robust Shoulders | 2 | 30 / 25 | 65 / 60 | 41s 19c |  |
| 15128 Robust Tunic | 2 | 31 / 26 | 65 / 60 | 54s 52c |  |
| 15129 Robust Helm | 2 | 31 / 26 | 65 / 60 | 45s 65c |  |
| 15130 Cutthroat's Vest | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15131 Cutthroat's Boots | 2 | 32 / 27 | 65 / 60 | 50s 59c |  |
| 15132 Cutthroat's Armguards | 2 | 29 / 24 | 65 / 60 | 25s 43c |  |
| 15133 Cutthroat's Buckler | 2 | 33 / 28 | 65 / 60 | 95s 68c |  |
| 15134 Cutthroat's Hat | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15135 Cutthroat's Cape | 2 | 30 / 25 | 65 / 60 | 33s 94c |  |
| 15136 Cutthroat's Belt | 2 | 31 / 26 | 65 / 60 | 31s 23c |  |
| 15137 Cutthroat's Mitts | 2 | 33 / 28 | 65 / 60 | 37s 92c |  |
| 15139 Cutthroat's Pants | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 15140 Cutthroat's Mantle | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15142 Ghostwalker Boots | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 15143 Ghostwalker Bindings | 2 | 33 / 28 | 65 / 60 | 35s 99c |  |
| 15144 Ghostwalker Rags | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15145 Ghostwalker Buckler | 2 | 36 / 31 | 65 / 60 | 1g 23s 59c |  |
| 15146 Ghostwalker Crown | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15147 Ghostwalker Cloak | 2 | 33 / 28 | 65 / 60 | 43s 85c |  |
| 15148 Ghostwalker Belt | 2 | 34 / 29 | 65 / 60 | 40s 35c |  |
| 15149 Ghostwalker Gloves | 2 | 36 / 31 | 65 / 60 | 49s 1c |  |
| 15150 Ghostwalker Pads | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15151 Ghostwalker Legguards | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15152 Nocturnal Shoes | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15153 Nocturnal Cloak | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15154 Nocturnal Sash | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15155 Nocturnal Gloves | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15156 Nocturnal Cap | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15157 Nocturnal Leggings | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15158 Nocturnal Shoulder Pads | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 15159 Nocturnal Tunic | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15160 Nocturnal Wristbands | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15161 Imposing Belt | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15162 Imposing Boots | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15163 Imposing Bracers | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15164 Imposing Vest | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15165 Imposing Cape | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15166 Imposing Gloves | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15167 Imposing Bandana | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15168 Imposing Pants | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15169 Imposing Shoulders | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 15170 Potent Armor | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15171 Potent Boots | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15172 Potent Bands | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15173 Potent Cape | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15174 Potent Gloves | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15175 Potent Helmet | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15176 Potent Pants | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15177 Potent Shoulders | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15178 Potent Belt | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15179 Praetorian Padded Armor | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 15180 Praetorian Girdle | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 15181 Praetorian Boots | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15182 Praetorian Wristbands | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15183 Praetorian Cloak | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15184 Praetorian Gloves | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15185 Praetorian Coif | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 15186 Praetorian Leggings | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15187 Praetorian Pauldrons | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15188 Grand Armguards | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 15189 Grand Boots | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15190 Grand Cloak | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15191 Grand Belt | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 15192 Grand Gauntlets | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15193 Grand Crown | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 15194 Grand Legguards | 2 | 61 / 56 | 65 / 60 | 1g 80s 37c |  |
| 15195 Grand Breastplate | 2 | 62 / 57 | 65 / 60 | 1g 83s 51c |  |
| 15205 Owlsight Rifle | 2 | 20 / 17 | 65 / 60 | 26s 59c |  |
| 15206 Jadefinger Baton | 2 | 20 / 17 | 65 / 60 | 17s 15c | spirit 2, stamina 2 |
| 15207 Steelcap Shield | 2 | 20 / 17 | 65 / 60 | 22s 86c | strength 5, stamina 5 |
| 15210 Raider Shortsword | 2 | 16 / 11 | 65 / 60 | 20s 65c |  |
| 15211 Militant Shortsword | 2 | 22 / 17 | 65 / 60 | 47s 93c |  |
| 15212 Fighter Broadsword | 2 | 27 / 22 | 65 / 60 | 86s 27c |  |
| 15213 Mercenary Blade | 2 | 36 / 31 | 65 / 60 | 2g 4s 15c |  |
| 15214 Nobles Brand | 2 | 40 / 35 | 65 / 60 | 2g 83s 91c |  |
| 15215 Furious Falchion | 2 | 45 / 40 | 65 / 60 | 2g 9s 94c |  |
| 15216 Rune Sword | 2 | 51 / 46 | 65 / 60 | 1g 62s 8c |  |
| 15217 Widow Blade | 2 | 54 / 49 | 65 / 60 | 1g 93s 73c |  |
| 15218 Crystal Sword | 2 | 57 / 52 | 65 / 60 | 3g 8s 73c |  |
| 15219 Dimensional Blade | 2 | 59 / 54 | 65 / 60 | 3g 44s 81c |  |
| 15220 Battlefell Sabre | 2 | 62 / 57 | 65 / 60 | 3g 37s 94c |  |
| 15222 Barbed Club | 2 | 19 / 14 | 65 / 60 | 30s 48c |  |
| 15223 Jagged Star | 2 | 24 / 19 | 65 / 60 | 59s 42c |  |
| 15224 Battlesmasher | 2 | 25 / 20 | 65 / 60 | 67s 40c |  |
| 15225 Sequoia Hammer | 2 | 33 / 28 | 65 / 60 | 1g 48s 97c |  |
| 15226 Giant Club | 2 | 37 / 32 | 65 / 60 | 2g 18s 90c |  |
| 15227 Diamond-Tip Bludgeon | 2 | 49 / 44 | 65 / 60 | 1g 37s 3c |  |
| 15228 Smashing Star | 2 | 53 / 48 | 65 / 60 | 1g 76s 93c |  |
| 15229 Blesswind Hammer | 2 | 55 / 50 | 65 / 60 | 1g 99s 53c |  |
| 15230 Ridge Cleaver | 2 | 25 / 20 | 65 / 60 | 68s 89c |  |
| 15231 Splitting Hatchet | 2 | 31 / 26 | 65 / 60 | 1g 25s 83c |  |
| 15232 Hacking Cleaver | 2 | 33 / 28 | 65 / 60 | 1g 52s 81c |  |
| 15233 Savage Axe | 2 | 39 / 34 | 65 / 60 | 2g 61s 91c |  |
| 15234 Greater Scythe | 2 | 40 / 35 | 65 / 60 | 2g 83s 85c |  |
| 15235 Crescent Edge | 2 | 48 / 43 | 65 / 60 | 1g 31s 82c |  |
| 15236 Moon Cleaver | 2 | 52 / 47 | 65 / 60 | 1g 71s 79c |  |
| 15237 Corpse Harvester | 2 | 55 / 50 | 65 / 60 | 1g 90s 79c |  |
| 15238 Warlord's Axe | 2 | 58 / 53 | 65 / 60 | 3g 4s 14c |  |
| 15239 Felstone Reaver | 2 | 61 / 56 | 65 / 60 | 3g 41s 29c |  |
| 15240 Demon's Claw | 2 | 64 / 59 | 65 / 60 | 3g 56s 75c |  |
| 15241 Battle Knife | 2 | 26 / 21 | 65 / 60 | 75s 30c |  |
| 15242 Honed Stiletto | 2 | 30 / 25 | 65 / 60 | 1g 10s 67c |  |
| 15243 Deadly Kris | 2 | 36 / 31 | 65 / 60 | 1g 96s 79c |  |
| 15244 Razor Blade | 2 | 42 / 37 | 65 / 60 | 3g 19s 25c |  |
| 15245 Vorpal Dagger | 2 | 50 / 45 | 65 / 60 | 1g 45s 53c |  |
| 15246 Demon Blade | 2 | 62 / 57 | 65 / 60 | 3g 55s 12c |  |
| 15247 Bloodstrike Dagger | 2 | 64 / 59 | 65 / 60 | 3g 66s 13c |  |
| 15248 Gleaming Claymore | 2 | 20 / 15 | 65 / 60 | 44s 80c |  |
| 15249 Polished Zweihander | 2 | 26 / 21 | 65 / 60 | 96s 95c |  |
| 15250 Glimmering Flamberge | 2 | 32 / 27 | 65 / 60 | 1g 72s 38c |  |
| 15251 Headstriker Sword | 2 | 43 / 38 | 65 / 60 | 2g 38s 24c |  |
| 15252 Tusker Sword | 2 | 49 / 44 | 65 / 60 | 1g 74s 41c |  |
| 15253 Beheading Blade | 2 | 52 / 47 | 65 / 60 | 1g 97s 17c |  |
| 15254 Dark Espadon | 2 | 54 / 49 | 65 / 60 | 2g 22s 40c |  |
| 15255 Gallant Flamberge | 2 | 57 / 52 | 65 / 60 | 3g 54s 55c |  |
| 15256 Massacre Sword | 2 | 59 / 54 | 65 / 60 | 3g 96s 9c |  |
| 15257 Shin Blade | 2 | 62 / 57 | 65 / 60 | 4g 29s 17c |  |
| 15259 Hefty Battlehammer | 2 | 25 / 20 | 65 / 60 | 82s 67c |  |
| 15260 Stone Hammer | 2 | 38 / 33 | 65 / 60 | 2g 88s 92c |  |
| 15261 Sequoia Branch | 2 | 40 / 35 | 65 / 60 | 3g 38s 27c |  |
| 15262 Greater Maul | 2 | 46 / 41 | 65 / 60 | 1g 34s 70c |  |
| 15263 Royal Mallet | 2 | 50 / 45 | 65 / 60 | 1g 80s 56c |  |
| 15264 Backbreaker | 2 | 56 / 51 | 65 / 60 | 3g 45s 98c |  |
| 15265 Painbringer | 2 | 58 / 53 | 65 / 60 | 3g 90s 20c |  |
| 15266 Fierce Mauler | 2 | 61 / 56 | 65 / 60 | 4g 37s 82c |  |
| 15267 Brutehammer | 2 | 63 / 58 | 65 / 60 | 4g 51s 56c |  |
| 15268 Twin-bladed Axe | 2 | 16 / 11 | 65 / 60 | 25s 61c |  |
| 15269 Massive Battle Axe | 2 | 24 / 19 | 65 / 60 | 75s 92c |  |
| 15270 Gigantic War Axe | 2 | 46 / 41 | 65 / 60 | 1g 42s 35c |  |
| 15271 Colossal Great Axe | 2 | 56 / 51 | 65 / 60 | 3g 64s 18c |  |
| 15272 Razor Axe | 2 | 59 / 54 | 65 / 60 | 4g 31s 17c |  |
| 15273 Death Striker | 2 | 63 / 58 | 65 / 60 | 4g 28s 34c |  |
| 15274 Diviner Long Staff | 2 | 52 / 47 | 65 / 60 | 1g 97s 92c |  |
| 15275 Thaumaturgist Staff | 2 | 54 / 49 | 65 / 60 | 2g 23s 22c |  |
| 15276 Magus Long Staff | 2 | 58 / 53 | 65 / 60 | 3g 77s 19c |  |
| 15278 Solstice Staff | 2 | 60 / 55 | 65 / 60 | 4g 19s 5c |  |
| 15279 Ivory Wand | 2 | 51 / 46 | 65 / 60 | 1g 14s 17c |  |
| 15280 Wizard's Hand | 2 | 53 / 48 | 65 / 60 | 1g 28s 77c |  |
| 15281 Glowstar Rod | 2 | 57 / 52 | 65 / 60 | 2g 17s 58c |  |
| 15282 Dragon Finger | 2 | 60 / 55 | 65 / 60 | 2g 55s 24c |  |
| 15283 Lunar Wand | 2 | 64 / 59 | 65 / 60 | 2g 70s 49c |  |
| 15284 Long Battle Bow | 2 | 29 / 24 | 65 / 60 | 76s 0c |  |
| 15285 Archer's Longbow | 2 | 32 / 27 | 65 / 60 | 1g 1s 53c |  |
| 15286 Long Redwood Bow | 2 | 35 / 30 | 65 / 60 | 1g 39s 22c |  |
| 15287 Crusader Bow | 2 | 45 / 40 | 65 / 60 | 3g 12s 92c |  |
| 15288 Blasthorn Bow | 2 | 61 / 56 | 65 / 60 | 2g 71s 55c |  |
| 15291 Harpy Needler | 2 | 51 / 46 | 65 / 60 | 1g 22s 45c |  |
| 15294 Siege Bow | 2 | 53 / 48 | 65 / 60 | 1g 25s 85c |  |
| 15295 Quillfire Bow | 2 | 55 / 50 | 65 / 60 | 1g 41s 95c |  |
| 15296 Hawkeye Bow | 2 | 63 / 58 | 65 / 60 | 2g 59s 95c |  |
| 15298 Grizzly Buckler | 2 | 13 / 8 | 65 / 60 | 7s 63c |  |
| 15303 Grizzly Pants | 2 | 14 / 9 | 65 / 60 | 7s 48c |  |
| 15304 Grizzly Jerkin | 2 | 16 / 11 | 65 / 60 | 10s 36c |  |
| 15305 Feral Shoes | 2 | 18 / 13 | 65 / 60 | 10s 31c |  |
| 15306 Feral Bindings | 2 | 16 / 11 | 65 / 60 | 5s 22c |  |
| 15307 Feral Buckler | 2 | 19 / 14 | 65 / 60 | 20s 39c |  |
| 15308 Feral Cord | 2 | 17 / 12 | 65 / 60 | 6s 4c |  |
| 15309 Feral Cloak | 2 | 15 / 10 | 65 / 60 | 5s 50c |  |
| 15310 Feral Gloves | 2 | 18 / 13 | 65 / 60 | 7s 0c |  |
| 15311 Feral Harness | 2 | 22 / 17 | 65 / 60 | 24s 57c |  |
| 15312 Feral Leggings | 2 | 20 / 15 | 65 / 60 | 18s 65c |  |
| 15322 Smoothbore Gun | 2 | 39 / 34 | 65 / 60 | 1g 93s 63c | spellPower 10 |
| 15323 Percussion Shotgun | 2 | 50 / 45 | 65 / 60 | 1g 11s 20c |  |
| 15324 Burnside Rifle | 2 | 56 / 51 | 65 / 60 | 2g 13s 5c |  |
| 15325 Sharpshooter Harquebus | 2 | 60 / 55 | 65 / 60 | 2g 64s 88c |  |
| 15329 Wrangler's Belt | 2 | 24 / 19 | 65 / 60 | 15s 58c |  |
| 15330 Wrangler's Boots | 2 | 25 / 20 | 65 / 60 | 26s 49c |  |
| 15331 Wrangler's Wristbands | 2 | 23 / 18 | 65 / 60 | 13s 88c |  |
| 15332 Wrangler's Buckler | 2 | 27 / 22 | 65 / 60 | 56s 60c |  |
| 15333 Wrangler's Cloak | 2 | 22 / 17 | 65 / 60 | 13s 43c |  |
| 15334 Wrangler's Gloves | 2 | 27 / 22 | 65 / 60 | 20s 71c |  |
| 15335 Briarsteel Shortsword | 2 | 14 / 12 | 65 / 60 | 14s 52c | stamina 8 |
| 15336 Wrangler's Leggings | 2 | 27 / 22 | 65 / 60 | 41s 73c |  |
| 15337 Wrangler's Wraps | 2 | 29 / 24 | 65 / 60 | 50s 69c |  |
| 15338 Wrangler's Mantle | 2 | 28 / 23 | 65 / 60 | 34s 69c |  |
| 15339 Pathfinder Hat | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15340 Pathfinder Cloak | 2 | 27 / 22 | 65 / 60 | 25s 41c |  |
| 15341 Pathfinder Footpads | 2 | 30 / 25 | 65 / 60 | 42s 43c |  |
| 15342 Pathfinder Guard | 2 | 30 / 25 | 65 / 60 | 72s 69c |  |
| 15343 Pathfinder Gloves | 2 | 30 / 25 | 65 / 60 | 28s 49c |  |
| 15344 Pathfinder Pants | 2 | 31 / 26 | 65 / 60 | 54s 52c |  |
| 15345 Pathfinder Shoulder Pads | 2 | 31 / 26 | 65 / 60 | 47s 36c |  |
| 15346 Pathfinder Vest | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 15347 Pathfinder Belt | 2 | 28 / 23 | 65 / 60 | 23s 89c |  |
| 15348 Pathfinder Bracers | 2 | 26 / 21 | 65 / 60 | 19s 82c |  |
| 15349 Headhunter's Belt | 2 | 33 / 28 | 65 / 60 | 38s 75c |  |
| 15350 Headhunter's Slippers | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15351 Headhunter's Bands | 2 | 30 / 25 | 65 / 60 | 27s 25c |  |
| 15352 Headhunter's Buckler | 2 | 34 / 29 | 65 / 60 | 1g 2s 54c |  |
| 15353 Headhunter's Headdress | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15354 Headhunter's Cloak | 2 | 32 / 27 | 65 / 60 | 40s 2c |  |
| 15355 Headhunter's Mitts | 2 | 34 / 29 | 65 / 60 | 40s 51c |  |
| 15356 Headhunter's Armor | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15357 Headhunter's Spaulders | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 15358 Headhunter's Woolies | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 15359 Trickster's Vest | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15360 Trickster's Bindings | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15361 Trickster's Sash | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15362 Trickster's Boots | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15363 Trickster's Headdress | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15364 Trickster's Cloak | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15365 Trickster's Handwraps | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15366 Trickster's Leggings | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 15367 Trickster's Protector | 2 | 39 / 34 | 65 / 60 | 1g 56s 17c |  |
| 15368 Trickster's Pauldrons | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15369 Wolf Rider's Belt | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15370 Wolf Rider's Boots | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 15371 Wolf Rider's Cloak | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15372 Wolf Rider's Gloves | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15373 Wolf Rider's Headgear | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15374 Wolf Rider's Leggings | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 15375 Wolf Rider's Shoulder Pads | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15376 Wolf Rider's Padded Armor | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15377 Wolf Rider's Wristbands | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15378 Rageclaw Belt | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15379 Rageclaw Boots | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15380 Rageclaw Bracers | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15381 Rageclaw Chestguard | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15382 Rageclaw Cloak | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15383 Rageclaw Gloves | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15384 Rageclaw Helm | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15385 Rageclaw Leggings | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15386 Rageclaw Shoulder Pads | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15387 Jadefire Bracelets | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15388 Jadefire Belt | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15389 Jadefire Sabatons | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 15390 Jadefire Chestguard | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15391 Jadefire Cap | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15392 Jadefire Cloak | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15393 Jadefire Gloves | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15394 Jadefire Pants | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15395 Jadefire Epaulets | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 15396 Curvewood Dagger | 2 | 14 / 12 | 65 / 60 | 14s 57c | stamina 8 |
| 15397 Oakthrush Staff | 2 | 14 / 12 | 65 / 60 | 18s 28c | intellect 12, stamina 12 |
| 15399 Dryweed Belt | 2 | 14 / 11 | 65 / 60 | 3s 78c | intellect 16 |
| 15403 Ridgeback Bracers | 2 | 18 / 9 | 65 / 60 | 7s 0c | spirit 6, stamina 6 |
| 15404 Breakwater Girdle | 2 | 18 / 9 | 65 / 60 | 8s 43c | agility 5, stamina 8 |
| 15405 Shucking Gloves | 2 | 17 / 15 | 65 / 60 | 6s 13c | intellect 8, stamina 8 |
| 15406 Crustacean Boots | 2 | 17 / 15 | 65 / 60 | 10s 6c | stamina 11 |
| 15424 Axe of Orgrimmar | 2 | 18 / 9 | 65 / 60 | 35s 12c | strength 9, stamina 9 |
| 15425 Peerless Bracers | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15426 Peerless Boots | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15427 Peerless Cloak | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15428 Peerless Belt | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15429 Peerless Gloves | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15430 Peerless Headband | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15431 Peerless Leggings | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 15432 Peerless Shoulders | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15433 Peerless Armor | 2 | 61 / 56 | 65 / 60 | 1g 75s 83c |  |
| 15434 Supreme Sash | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 15435 Supreme Shoes | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 15436 Supreme Bracers | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15437 Supreme Cape | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 15438 Supreme Gloves | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 15439 Supreme Crown | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 15440 Supreme Leggings | 2 | 63 / 58 | 65 / 60 | 1g 85s 32c |  |
| 15441 Supreme Shoulders | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 15443 Kris of Orgrimmar | 2 | 18 / 9 | 65 / 60 | 28s 0c | spirit 6, stamina 6 |
| 15444 Staff of Orgrimmar | 2 | 18 / 9 | 65 / 60 | 35s 12c | intellect 17, spirit 10 |
| 15445 Hammer of Orgrimmar | 2 | 18 / 9 | 65 / 60 | 28s 19c | strength 5, stamina 5 |
| 15449 Ghastly Trousers | 2 | 18 / 9 | 65 / 60 | 10s 64c | intellect 14, stamina 7 |
| 15450 Dredgemire Leggings | 2 | 18 / 9 | 65 / 60 | 13s 35c | agility 7, spirit 7, stamina 7 |
| 15451 Gargoyle Leggings | 2 | 18 / 9 | 65 / 60 | 16s 8c | agility 6, strength 6, stamina 6 |
| 15452 Featherbead Bracers | 2 | 18 / 9 | 65 / 60 | 5s 38c | intellect 13 |
| 15453 Savannah Bracers | 2 | 18 / 9 | 65 / 60 | 6s 75c | stamina 9 |
| 15455 Dustfall Robes | 2 | 37 / 30 | 65 / 60 | 54s 52c | intellect 13, stamina 10 |
| 15456 Lightstep Leggings | 2 | 37 / 30 | 65 / 60 | 54s 52c | agility 13, stamina 5 |
| 15457 Desert Shoulders | 2 | 28 / 24 | 65 / 60 | 28s 36c | intellect 10, spirit 10 |
| 15458 Tundra Boots | 2 | 28 / 24 | 65 / 60 | 35s 58c | intellect 10, spirit 5, stamina 3 |
| 15459 Grimtoll Wristguards | 2 | 28 / 24 | 65 / 60 | 28s 57c | agility 1, strength 7, stamina 3 |
| 15461 Lightheel Boots | 2 | 25 / 23 | 65 / 60 | 21s 4c | intellect 9, spirit 9 |
| 15462 Loamflake Bracers | 2 | 25 / 23 | 65 / 60 | 16s 35c | agility 9 |
| 15463 Palestrider Gloves | 2 | 25 / 23 | 65 / 60 | 19s 69c | strength 9, stamina 3 |
| 15467 Inventor's League Ring | 2 | 31 / 24 | 65 / 60 | 1g 27s 15c | spirit 6, stamina 6 |
| 15468 Windsong Drape | 2 | 29 / 25 | 65 / 60 | 30s 18c | intellect 7, spirit 7 |
| 15469 Windsong Cinch | 2 | 29 / 25 | 65 / 60 | 25s 25c | stamina 5, attackPower 12 |
| 15470 Plainsguard Leggings | 2 | 29 / 20 | 65 / 60 | 60s 82c | strength 8, stamina 9 |
| 15471 Brawnhide Armor | 2 | 29 / 20 | 65 / 60 | 50s 86c | agility 5, spirit 4, stamina 12 |
| 15477 Charger's Pants | 2 | 11 / 6 | 65 / 60 | 4s 80c |  |
| 15479 Charger's Armor | 2 | 11 / 6 | 65 / 60 | 4s 49c |  |
| 15485 War Torn Pants | 2 | 14 / 9 | 65 / 60 | 8s 62c |  |
| 15486 War Torn Shield | 2 | 12 / 7 | 65 / 60 | 6s 15c |  |
| 15487 War Torn Tunic | 2 | 16 / 11 | 65 / 60 | 11s 98c |  |
| 15488 Bloodspattered Surcoat | 2 | 21 / 16 | 65 / 60 | 24s 18c |  |
| 15489 Bloodspattered Sabatons | 2 | 16 / 11 | 65 / 60 | 9s 9c |  |
| 15491 Bloodspattered Gloves | 2 | 15 / 10 | 65 / 60 | 5s 29c |  |
| 15492 Bloodspattered Sash | 2 | 15 / 10 | 65 / 60 | 5s 31c |  |
| 15493 Bloodspattered Loincloth | 2 | 18 / 13 | 65 / 60 | 16s 20c |  |
| 15494 Bloodspattered Shield | 2 | 18 / 13 | 65 / 60 | 17s 34c |  |
| 15495 Bloodspattered Wristbands | 2 | 15 / 10 | 65 / 60 | 5s 50c |  |
| 15497 Outrunner's Cord | 2 | 19 / 14 | 65 / 60 | 9s 70c |  |
| 15498 Outrunner's Slippers | 2 | 20 / 15 | 65 / 60 | 16s 86c |  |
| 15499 Outrunner's Cuffs | 2 | 18 / 13 | 65 / 60 | 7s 68c |  |
| 15500 Outrunner's Chestguard | 2 | 24 / 19 | 65 / 60 | 34s 45c |  |
| 15501 Outrunner's Cloak | 2 | 17 / 12 | 65 / 60 | 6s 73c |  |
| 15502 Outrunner's Gloves | 2 | 20 / 15 | 65 / 60 | 10s 28c |  |
| 15503 Outrunner's Legguards | 2 | 22 / 17 | 65 / 60 | 27s 29c |  |
| 15504 Outrunner's Shield | 2 | 22 / 17 | 65 / 60 | 29s 22c |  |
| 15506 Grunt's AnkleWraps | 2 | 21 / 16 | 65 / 60 | 18s 8c |  |
| 15507 Grunt's Bracers | 2 | 19 / 14 | 65 / 60 | 9s 11c |  |
| 15508 Grunt's Cape | 2 | 19 / 14 | 65 / 60 | 9s 14c |  |
| 15509 Grunt's Handwraps | 2 | 21 / 16 | 65 / 60 | 12s 14c |  |
| 15510 Grunt's Belt | 2 | 20 / 15 | 65 / 60 | 10s 59c |  |
| 15511 Grunt's Legguards | 2 | 24 / 19 | 65 / 60 | 36s 86c |  |
| 15512 Grunt's Shield | 2 | 24 / 19 | 65 / 60 | 39s 46c |  |
| 15513 Grunt's Pauldrons | 2 | 25 / 20 | 65 / 60 | 31s 60c |  |
| 15514 Grunt's Chestpiece | 2 | 26 / 21 | 65 / 60 | 47s 57c |  |
| 15515 Spiked Chain Belt | 2 | 25 / 20 | 65 / 60 | 21s 13c |  |
| 15516 Spiked Chain Slippers | 2 | 27 / 22 | 65 / 60 | 39s 70c |  |
| 15517 Spiked Chain Wristbands | 2 | 25 / 20 | 65 / 60 | 21s 27c |  |
| 15518 Spiked Chain Breastplate | 2 | 30 / 25 | 65 / 60 | 54s 52c |  |
| 15519 Spiked Chain Cloak | 2 | 23 / 18 | 65 / 60 | 15s 18c |  |
| 15520 Spiked Chain Gauntlets | 2 | 26 / 21 | 65 / 60 | 21s 99c |  |
| 15521 Spiked Chain Leggings | 2 | 27 / 22 | 65 / 60 | 48s 57c |  |
| 15522 Spiked Chain Shield | 2 | 29 / 24 | 65 / 60 | 62s 92c |  |
| 15523 Spiked Chain Shoulder Pads | 2 | 27 / 22 | 65 / 60 | 36s 87c |  |
| 15524 Sentry's Surcoat | 2 | 31 / 26 | 65 / 60 | 54s 52c |  |
| 15525 Sentry's Slippers | 2 | 28 / 23 | 65 / 60 | 40s 86c |  |
| 15526 Sentry's Cape | 2 | 24 / 19 | 65 / 60 | 17s 62c |  |
| 15527 Sentry's Gloves | 2 | 27 / 22 | 65 / 60 | 25s 51c |  |
| 15528 Sentry's Sash | 2 | 26 / 21 | 65 / 60 | 23s 28c |  |
| 15529 Sentry's Leggings | 2 | 29 / 24 | 65 / 60 | 54s 52c |  |
| 15530 Sentry's Shield | 2 | 31 / 26 | 65 / 60 | 80s 56c |  |
| 15531 Sentry's Shoulderguards | 2 | 30 / 25 | 65 / 60 | 51s 90c |  |
| 15532 Sentry's Armsplints | 2 | 26 / 21 | 65 / 60 | 23s 61c |  |
| 15533 Sentry's Headdress | 2 | 31 / 26 | 65 / 60 | 54s 52c |  |
| 15534 Wicked Chain Boots | 2 | 31 / 26 | 65 / 60 | 54s 52c |  |
| 15535 Wicked Chain Bracers | 2 | 29 / 24 | 65 / 60 | 31s 77c |  |
| 15536 Wicked Chain Chestpiece | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15537 Wicked Chain Cloak | 2 | 28 / 23 | 65 / 60 | 29s 9c |  |
| 15538 Wicked Chain Gauntlets | 2 | 30 / 25 | 65 / 60 | 35s 32c |  |
| 15539 Wicked Chain Waistband | 2 | 30 / 25 | 65 / 60 | 32s 7c |  |
| 15540 Wicked Chain Helmet | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15541 Wicked Chain Legguards | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 15542 Wicked Chain Shoulder Pads | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 15543 Wicked Chain Shield | 2 | 34 / 29 | 65 / 60 | 1g 4s 50c |  |
| 15544 Thick Scale Sabatons | 2 | 32 / 27 | 65 / 60 | 54s 52c |  |
| 15545 Thick Scale Bracelets | 2 | 30 / 25 | 65 / 60 | 33s 71c |  |
| 15546 Thick Scale Breastplate | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15547 Thick Scale Cloak | 2 | 29 / 24 | 65 / 60 | 30s 86c |  |
| 15548 Thick Scale Gauntlets | 2 | 32 / 27 | 65 / 60 | 41s 23c |  |
| 15549 Thick Scale Belt | 2 | 31 / 26 | 65 / 60 | 37s 62c |  |
| 15550 Thick Scale Crown | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 15551 Thick Scale Legguards | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 15552 Thick Scale Shield | 2 | 36 / 31 | 65 / 60 | 1g 30s 66c |  |
| 15553 Thick Scale Shoulder Pads | 2 | 34 / 29 | 65 / 60 | 54s 52c |  |
| 15554 Pillager's Girdle | 2 | 33 / 28 | 65 / 60 | 46s 34c |  |
| 15555 Pillager's Boots | 2 | 33 / 28 | 65 / 60 | 54s 52c |  |
| 15556 Pillager's Bracers | 2 | 32 / 27 | 65 / 60 | 42s 43c |  |
| 15557 Pillager's Chestguard | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15558 Pillager's Crown | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15559 Pillager's Cloak | 2 | 31 / 26 | 65 / 60 | 36s 25c |  |
| 15560 Pillager's Gloves | 2 | 34 / 29 | 65 / 60 | 48s 44c |  |
| 15561 Pillager's Leggings | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15562 Pillager's Pauldrons | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15563 Pillager's Shield | 2 | 37 / 32 | 65 / 60 | 1g 39s 7c |  |
| 15565 Marauder's Boots | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15566 Marauder's Bracers | 2 | 35 / 30 | 65 / 60 | 54s 47c |  |
| 15567 Marauder's Tunic | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 15568 Marauder's Cloak | 2 | 33 / 28 | 65 / 60 | 45s 35c |  |
| 15569 Marauder's Crest | 2 | 40 / 35 | 65 / 60 | 1g 79s 7c |  |
| 15570 Marauder's Gauntlets | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15571 Marauder's Belt | 2 | 35 / 30 | 65 / 60 | 54s 52c |  |
| 15572 Marauder's Circlet | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15573 Marauder's Leggings | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15574 Marauder's Shoulder Pads | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 15575 Sparkleshell Belt | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15576 Sparkleshell Sabatons | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15577 Sparkleshell Bracers | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15578 Sparkleshell Breastplate | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15579 Sparkleshell Cloak | 2 | 35 / 30 | 65 / 60 | 53s 7c |  |
| 15580 Sparkleshell Headwrap | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 15581 Sparkleshell Gauntlets | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15582 Sparkleshell Legguards | 2 | 40 / 35 | 65 / 60 | 54s 52c |  |
| 15583 Sparkleshell Shoulder Pads | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15584 Sparkleshell Shield | 2 | 41 / 36 | 65 / 60 | 1g 89s 87c |  |
| 15585 Pardoc Grips | 2 | 35 / 31 | 65 / 60 | 36s 18c | spirit 10, stamina 6 |
| 15587 Ringtail Girdle | 2 | 35 / 31 | 65 / 60 | 45s 56c | stamina 5, attackPower 16 |
| 15588 Bracesteel Belt | 2 | 35 / 31 | 65 / 60 | 54s 52c | agility 4, strength 4, stamina 7 |
| 15589 Steadfast Stompers | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15590 Steadfast Bracelets | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15591 Steadfast Breastplate | 2 | 43 / 38 | 65 / 60 | 62s 78c |  |
| 15592 Steadfast Buckler | 2 | 43 / 38 | 65 / 60 | 2g 11s 64c |  |
| 15593 Steadfast Coronet | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15594 Steadfast Cloak | 2 | 37 / 32 | 65 / 60 | 54s 52c |  |
| 15595 Steadfast Gloves | 2 | 39 / 34 | 65 / 60 | 54s 52c |  |
| 15596 Steadfast Legplates | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15597 Steadfast Shoulders | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15598 Steadfast Girdle | 2 | 38 / 33 | 65 / 60 | 54s 52c |  |
| 15599 Ancient Greaves | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 15600 Ancient Vambraces | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15601 Ancient Chestpiece | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15602 Ancient Crown | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15603 Ancient Cloak | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15604 Ancient Defender | 2 | 46 / 41 | 65 / 60 | 1g 39s 48c |  |
| 15605 Ancient Gauntlets | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15606 Ancient Belt | 2 | 41 / 36 | 65 / 60 | 54s 52c |  |
| 15607 Ancient Legguards | 2 | 44 / 39 | 65 / 60 | 64s 47c |  |
| 15608 Ancient Pauldrons | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 15609 Bonelink Armor | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15610 Bonelink Bracers | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15611 Bonelink Cape | 2 | 43 / 38 | 65 / 60 | 54s 52c |  |
| 15612 Bonelink Gauntlets | 2 | 44 / 39 | 65 / 60 | 54s 52c |  |
| 15613 Bonelink Belt | 2 | 42 / 37 | 65 / 60 | 54s 52c |  |
| 15614 Bonelink Sabatons | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15615 Bonelink Helmet | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15616 Bonelink Legplates | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15617 Bonelink Epaulets | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15618 Bonelink Wall Shield | 2 | 47 / 42 | 65 / 60 | 1g 47s 28c |  |
| 15619 Gryphon Mail Belt | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15620 Gryphon Mail Bracelets | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15621 Gryphon Mail Buckler | 2 | 51 / 46 | 65 / 60 | 98s 54c |  |
| 15622 Gryphon Mail Breastplate | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15623 Gryphon Mail Crown | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15624 Gryphon Cloak | 2 | 45 / 40 | 65 / 60 | 54s 52c |  |
| 15625 Gryphon Mail Gauntlets | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15626 Gryphon Mail Greaves | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15627 Gryphon Mail Legguards | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15628 Gryphon Mail Pauldrons | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15629 Formidable Bracers | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15630 Formidable Sabatons | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15631 Formidable Chestpiece | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15632 Formidable Cape | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15633 Formidable Crest | 2 | 52 / 47 | 65 / 60 | 1g 1s 31c |  |
| 15634 Formidable Circlet | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15635 Formidable Gauntlets | 2 | 48 / 43 | 65 / 60 | 54s 52c |  |
| 15636 Formidable Belt | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15637 Formidable Legguards | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15638 Formidable Shoulder Pads | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15639 Ironhide Bracers | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 15640 Ironhide Breastplate | 2 | 56 / 51 | 65 / 60 | 1g 68s 61c |  |
| 15641 Ironhide Belt | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15642 Ironhide Greaves | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15643 Ironhide Cloak | 2 | 49 / 44 | 65 / 60 | 54s 52c |  |
| 15644 Ironhide Gauntlets | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15645 Ironhide Helmet | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15646 Ironhide Legguards | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15647 Ironhide Pauldrons | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 15648 Ironhide Shield | 2 | 56 / 51 | 65 / 60 | 1g 38s 83c |  |
| 15649 Merciless Bracers | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15650 Merciless Surcoat | 2 | 57 / 52 | 65 / 60 | 1g 85s 26c |  |
| 15651 Merciless Crown | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15652 Merciless Cloak | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15653 Merciless Gauntlets | 2 | 53 / 48 | 65 / 60 | 54s 52c |  |
| 15654 Merciless Belt | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15655 Merciless Legguards | 2 | 56 / 51 | 65 / 60 | 1g 98s 62c |  |
| 15656 Merciless Epaulets | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15657 Merciless Shield | 2 | 57 / 52 | 65 / 60 | 1g 41s 41c |  |
| 15658 Impenetrable Sabatons | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 15659 Impenetrable Bindings | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15660 Impenetrable Breastplate | 2 | 61 / 56 | 65 / 60 | 2g 11s 77c |  |
| 15661 Impenetrable Cloak | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15662 Impenetrable Gauntlets | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 15663 Impenetrable Belt | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15664 Impenetrable Helmet | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15665 Impenetrable Legguards | 2 | 60 / 55 | 65 / 60 | 2g 12s 67c |  |
| 15666 Impenetrable Pauldrons | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 15667 Impenetrable Wall | 2 | 61 / 56 | 65 / 60 | 2g 31s 65c |  |
| 15668 Magnificent Bracers | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15669 Magnificent Breastplate | 2 | 62 / 57 | 65 / 60 | 2g 21s 74c |  |
| 15670 Magnificent Helmet | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 15671 Magnificent Cloak | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15672 Magnificent Gauntlets | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15673 Magnificent Belt | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15674 Magnificent Greaves | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15675 Magnificent Guard | 2 | 62 / 57 | 65 / 60 | 2g 24s 80c |  |
| 15676 Magnificent Leggings | 2 | 61 / 56 | 65 / 60 | 2g 8s 66c |  |
| 15677 Magnificent Shoulders | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 15678 Triumphant Sabatons | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 15679 Triumphant Bracers | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 15681 Triumphant Cloak | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15682 Triumphant Gauntlets | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 15683 Triumphant Girdle | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15684 Triumphant Skullcap | 2 | 64 / 59 | 65 / 60 | 1g 67s 79c |  |
| 15685 Triumphant Legplates | 2 | 63 / 58 | 65 / 60 | 2g 21s 56c |  |
| 15686 Triumphant Shoulder Pads | 2 | 63 / 58 | 65 / 60 | 1g 67s 50c |  |
| 15689 Trader's Ring | 2 | 35 / 30 | 65 / 60 | 54s 52c | stamina 8 |
| 15690 Kodobone Necklace | 2 | 41 / 29 | 65 / 60 | 54s 52c | spirit 4, stamina 7 |
| 15693 Grand Shoulders | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 15694 Merciless Greaves | 2 | 54 / 49 | 65 / 60 | 54s 52c |  |
| 15697 Kodo Rustler Boots | 2 | 38 / 30 | 65 / 60 | 54s 52c | intellect 10, spirit 6, stamina 4 |
| 15698 Wrangling Spaulders | 2 | 38 / 30 | 65 / 60 | 54s 52c | agility 2, strength 8, stamina 6 |
| 15866 Veildust Medicine Bag | 2 | 15 / 14 | 65 / 60 | 11s 25c | intellect 3, spirit 3 |
| 15887 Heroic Guard | 2 | 62 / 57 | 65 / 60 | 2g 29s 85c |  |
| 15890 Vanguard Shield | 2 | 59 / 54 | 65 / 60 | 2g 15s 26c | spirit 5, stamina 12 |
| 15891 Hulking Shield | 2 | 26 / 21 | 65 / 60 | 50s 37c | stamina 8 |
| 15892 Slayer's Shield | 2 | 32 / 27 | 65 / 60 | 89s 56c | agility 3, strength 6 |
| 15893 Prospector's Buckler | 2 | 21 / 16 | 65 / 60 | 27s 6c | intellect 10, stamina 3 |
| 15894 Bristlebark Buckler | 2 | 25 / 20 | 65 / 60 | 45s 6c | agility 4, intellect 8 |
| 15912 Buccaneer's Orb | 2 | 23 / 18 | 65 / 60 | 22s 97c |  |
| 15918 Conjurer's Sphere | 2 | 38 / 33 | 65 / 60 | 54s 52c | hasteRating 4, spellPower 5 |
| 15925 Journeyman's Stave | 2 | 10 / 5 | 65 / 60 | 8s 79c | stamina 3 |
| 15926 Spellbinder Orb | 2 | 17 / 12 | 65 / 60 | 16s 5c | intellect 5 |
| 15927 Bright Sphere | 2 | 27 / 22 | 65 / 60 | 37s 29c | intellect 4, spirit 2 |
| 15928 Silver-thread Rod | 2 | 31 / 26 | 65 / 60 | 47s 74c | spirit 5, stamina 3 |
| 15929 Nightsky Orb | 2 | 37 / 32 | 65 / 60 | 87s 93c | intellect 6, spirit 3, stamina 2 |
| 15930 Imperial Red Scepter | 2 | 56 / 51 | 65 / 60 | 91s 46c | agility 2, intellect 12, stamina 4 |
| 15931 Arcane Star | 2 | 61 / 56 | 65 / 60 | 54s 52c | intellect 9, spirit 8, stamina 5 |
| 15932 Disciple's Stein | 2 | 12 / 7 | 65 / 60 | 10s 55c | intellect 4, stamina 4 |
| 15933 Simple Branch | 2 | 15 / 10 | 65 / 60 | 12s 40c | hasteRating 4, spellPower 3 |
| 15934 Sage's Stave | 2 | 32 / 27 | 65 / 60 | 51s 92c |  |
| 15935 Durable Rod | 2 | 34 / 29 | 65 / 60 | 54s 52c | intellect 7, spellPower 3 |
| 15936 Duskwoven Branch | 2 | 55 / 50 | 65 / 60 | 54s 52c |  |
| 15937 Hibernal Sphere | 2 | 51 / 46 | 65 / 60 | 79s 23c | spirit 12 |
| 15938 Mystical Orb | 2 | 58 / 53 | 65 / 60 | 54s 52c |  |
| 15939 Councillor's Scepter | 2 | 59 / 54 | 65 / 60 | 54s 52c |  |
| 15940 Elegant Scepter | 2 | 62 / 57 | 65 / 60 | 54s 52c |  |
| 15941 High Councillor's Scepter | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 15943 Imbued Shield | 2 | 61 / 56 | 65 / 60 | 2g 23s 34c | strength 3, stamina 14 |
| 15944 Ancestral Orb | 2 | 12 / 7 | 65 / 60 | 10s 26c | intellect 5 |
| 15945 Runic Stave | 2 | 18 / 13 | 65 / 60 | 16s 76c | spirit 3, stamina 3, spellPower 3 |
| 15946 Mystic's Sphere | 2 | 23 / 18 | 65 / 60 | 22s 48c | spirit 3, stamina 2 |
| 15947 Sanguine Star | 2 | 28 / 23 | 65 / 60 | 37s 74c | spirit 4, stamina 4 |
| 15962 Satyr's Rod | 2 | 33 / 28 | 65 / 60 | 54s 32c | agility 1, intellect 6, spirit 2 |
| 15963 Stonecloth Branch | 2 | 39 / 34 | 65 / 60 | 97s 74c | strength 3, stamina 8 |
| 15964 Silksand Star | 2 | 44 / 39 | 65 / 60 | 1g 27s 29c | spirit 9, stamina 2 |
| 15965 Windchaser Orb | 2 | 49 / 44 | 65 / 60 | 79s 97c | agility 1, spirit 11, stamina 2 |
| 15966 Venomshroud Orb | 2 | 54 / 49 | 65 / 60 | 91s 37c | spirit 10, stamina 5 |
| 15967 Highborne Star | 2 | 59 / 54 | 65 / 60 | 54s 52c | agility 3, intellect 11, stamina 6 |
| 15968 Elunarian Sphere | 2 | 64 / 59 | 65 / 60 | 54s 52c | agility 2, intellect 14, stamina 3 |
| 15969 Beaded Orb | 2 | 10 / 5 | 65 / 60 | 8s 50c | stamina 5, spellPower 3 |
| 15970 Native Branch | 2 | 15 / 10 | 65 / 60 | 11s 74c | hasteRating 4, spellPower 3 |
| 15971 Aboriginal Rod | 2 | 20 / 15 | 65 / 60 | 21s 29c | hasteRating 3, spellPower 5 |
| 15972 Ritual Stein | 2 | 24 / 19 | 65 / 60 | 23s 43c |  |
| 15973 Watcher's Star | 2 | 30 / 25 | 65 / 60 | 46s 27c | hasteRating 3, spellPower 4 |
| 15974 Pagan Rod | 2 | 26 / 21 | 65 / 60 | 29s 23c | hasteRating 4, spellPower 3 |
| 15975 Raincaller Scepter | 2 | 31 / 26 | 65 / 60 | 48s 42c |  |
| 15976 Thistlefur Branch | 2 | 36 / 31 | 65 / 60 | 54s 52c |  |
| 15977 Vital Orb | 2 | 37 / 32 | 65 / 60 | 54s 52c | hasteRating 3, spellPower 5 |
| 15978 Geomancer's Rod | 2 | 41 / 36 | 65 / 60 | 54s 52c | hasteRating 6, spellPower 7 |
| 15979 Embersilk Stave | 2 | 42 / 37 | 65 / 60 | 54s 52c | hasteRating 5, spellPower 7 |
| 15980 Darkmist Orb | 2 | 46 / 41 | 65 / 60 | 54s 52c |  |
| 15981 Lunar Sphere | 2 | 47 / 42 | 65 / 60 | 54s 52c |  |
| 15982 Bloodwoven Rod | 2 | 51 / 46 | 65 / 60 | 54s 52c |  |
| 15983 Gaea's Scepter | 2 | 52 / 47 | 65 / 60 | 54s 52c |  |
| 15984 Opulent Scepter | 2 | 56 / 51 | 65 / 60 | 54s 52c |  |
| 15985 Arachnidian Branch | 2 | 57 / 52 | 65 / 60 | 54s 52c |  |
| 15986 Bonecaster's Star | 2 | 60 / 55 | 65 / 60 | 54s 52c |  |
| 15987 Astral Orb | 2 | 61 / 56 | 65 / 60 | 54s 52c |  |
| 15988 Resplendent Orb | 2 | 63 / 58 | 65 / 60 | 54s 52c |  |
| 15990 Enduring Shield | 2 | 39 / 34 | 65 / 60 | 1g 71s 26c | agility 3, strength 6, stamina 4 |
| 15991 Warleader's Shield | 2 | 63 / 58 | 65 / 60 | 2g 19s 24c | agility 4, stamina 14 |
| 16604 Moon Robes of Elune | 2 | 5 / 5 | 65 / 60 | 44c | spirit 20 |
| 16605 Friar's Robes of the Light | 2 | 5 / 5 | 65 / 60 | 44c | spirit 20 |
| 16606 Juju Hex Robes | 2 | 5 / 5 | 65 / 60 | 44c | spirit 20 |
| 16607 Acolyte's Sacrificial Robes | 2 | 5 / 5 | 65 / 60 | 44c | spirit 20 |
| 16658 Wildhunter Cloak | 2 | 32 / 20 | 65 / 60 | 41s 24c | stamina 6 |
| 16659 Deftkin Belt | 2 | 27 / 23 | 65 / 60 | 21s 41c | agility 4, stamina 3, attackPower 12 |
| 16660 Driftmire Shield | 2 | 27 / 23 | 65 / 60 | 54s 52c | strength 3, intellect 4, stamina 4 |
| 16661 Soft Willow Cape | 2 | 27 / 23 | 65 / 60 | 25s 88c | intellect 13 |
| 16738 Witherseed Gloves | 2 | 48 / 44 | 65 / 60 | 54s 52c | spirit 13, stamina 7 |
| 16739 Rugwood Mantle | 2 | 48 / 44 | 65 / 60 | 54s 52c | intellect 12, spirit 4, stamina 6 |
| 16740 Shredder Operating Gloves | 2 | 31 / 23 | 65 / 60 | 25s 81c | intellect 8, stamina 7, spellPower 3 |
| 16741 Oilrag Handwraps | 2 | 31 / 23 | 65 / 60 | 32s 38c | intellect 3, spirit 12, stamina 3 |
| 16791 Silkstream Cuffs | 2 | 38 / 30 | 65 / 60 | 47s 81c | intellect 6, spirit 5, stamina 5 |
| 16793 Arcmetal Shoulders | 2 | 38 / 30 | 65 / 60 | 54s 52c | agility 10, stamina 5 |
| 16794 Gripsteel Wristguards | 2 | 38 / 32 | 65 / 60 | 54s 52c | agility 3, strength 5, stamina 5 |
| 16873 Braidfur Gloves | 2 | 38 / 32 | 65 / 60 | 54s 52c | intellect 8, spirit 5, stamina 6 |
| 16889 Polished Walking Staff | 2 | 24 / 20 | 65 / 60 | 77s 34c | intellect 17, stamina 7 |
| 16890 Slatemetal Cutlass | 2 | 24 / 20 | 65 / 60 | 62s 8c | agility 5, strength 5 |
| 16891 Claystone Shortsword | 2 | 21 / 12 | 65 / 60 | 42s 43c | stamina 8 |
| 16894 Clear Crystal Rod | 2 | 21 / 12 | 65 / 60 | 49s 84c | intellect 13, stamina 10 |
| 16981 Owlbeard Bracers | 2 | 20 / 14 | 65 / 60 | 7s 30c | intellect 8, spirit 4, stamina 4 |
| 16985 Windseeker Boots | 2 | 25 / 17 | 65 / 60 | 21s 20c | spirit 14 |
| 16986 Sandspire Gloves | 2 | 25 / 17 | 65 / 60 | 21s 27c | strength 9, stamina 3 |
| 16987 Screecher Belt | 2 | 27 / 18 | 65 / 60 | 22s 12c | intellect 5, spirit 2, stamina 3, attackPower 12 |
| 16990 Spritekin Cloak | 2 | 27 / 18 | 65 / 60 | 24s 95c | agility 6, stamina 5 |
| 17039 Skullbreaker | 2 | 36 / 28 | 65 / 60 | 1g 2s 56c | intellect 8, stamina 5 |
| 17042 Nail Spitter | 2 | 36 / 28 | 65 / 60 | 70s 39c |  |
| 17043 Zealot's Robe | 2 | 36 / 28 | 65 / 60 | 54s 52c | intellect 5, spirit 4, stamina 15 |
| 17047 Luminescent Amice | 2 | 30 / 20 | 65 / 60 | 32s 83c | intellect 6, spirit 3, stamina 9 |
| 17508 Forcestone Buckler | 2 | 41 / 28 | 65 / 60 | 97s 22c | spirit 9, stamina 3 |
| 17686 Master Hunter's Bow | 2 | 43 / 28 | 65 / 60 | 1g 25s 73c |  |
| 17687 Master Hunter's Rifle | 2 | 43 / 28 | 65 / 60 | 1g 26s 17c |  |
| 17688 Jungle Boots | 2 | 40 / 30 | 65 / 60 | 59s 43c | strength 8, stamina 5 |
| 17692 Horn Ring | 2 | 23 / 20 | 65 / 60 | 17s 63c | spirit 4, stamina 6 |
| 17694 Band of the Fist | 2 | 25 / 17 | 65 / 60 | 17s 63c | agility 5, strength 5 |
| 17695 Chestnut Mantle | 2 | 26 / 17 | 65 / 60 | 23s 27c | intellect 14, stamina 5 |
| 17768 Woodseed Hoop | 2 | 47 / 41 | 65 / 60 | 54s 52c | intellect 9, stamina 5 |
| 17770 Branchclaw Gauntlets | 2 | 47 / 41 | 65 / 60 | 54s 52c | strength 12, healthRegen 2 |
| 17772 Zealous Shadowshard Pendant | 2 | 42 / 39 | 65 / 60 | 54s 52c | attackPower 20 |
| 17773 Prodigious Shadowshard Pendant | 2 | 42 / 39 | 65 / 60 | 54s 52c | intellect 13 |
| 17775 Acumen Robes | 2 | 47 / 41 | 65 / 60 | 54s 52c | intellect 24 |
| 17776 Sprightring Helm | 2 | 47 / 41 | 65 / 60 | 54s 52c | agility 15, stamina 10 |
| 17777 Relentless Chain | 2 | 47 / 41 | 65 / 60 | 54s 52c | intellect 11, stamina 10, attackPower 20 |
| 17778 Sagebrush Girdle | 2 | 47 / 41 | 65 / 60 | 54s 52c | agility 15 |
| 17779 Hulkstone Pauldrons | 2 | 47 / 41 | 65 / 60 | 54s 52c | strength 5, stamina 13 |
| 17922 Lionfur Armor | 2 | 10 / 5 | 65 / 60 | 3s 15c | intellect 22 |
| 18337 Orphic Bracers | 2 | 59 / 54 | 65 / 60 | 54s 52c | intellect 7, spirit 7, spellPower 9 |
| 18339 Eidolon Cloak | 2 | 59 / 54 | 65 / 60 | 54s 52c | stamina 10 |
| 18343 Petrified Band | 2 | 59 / 59 | 65 / 60 | 54s 52c | stamina 9 |
| 18672 Elemental Ember | 2 | 59 / 54 | 65 / 60 | 54s 52c | stamina 10 |
| 18674 Hardened Stone Band | 2 | 59 / 54 | 65 / 60 | 54s 52c | strength 8, stamina 8, defenseRating 5 |
| 18679 Frigid Ring | 2 | 61 / 56 | 65 / 60 | 1g 67s 58c | intellect 11, spellPower 12 |
| 18957 Brushwood Blade | 2 | 10 / 3 | 65 / 60 | 6s 25c | stamina 8 |
| 19022 Nat Pagle's Extreme Angler FC-5000 | 2 | 50 / 44 | 65 / 60 | 2g 38s 17c |  |
| 19037 Emerald Peak Spaulders | 2 | 48 / 39 | 65 / 60 | 71s 10c | agility 6, strength 7, stamina 10 |
| 19038 Ring of Subtlety | 2 | 48 / 39 | 65 / 60 | 61s 75c | manaRegen 13 |
| 19039 Zorbin's Water Resistant Hat | 2 | 48 / 45 | 65 / 60 | 54s 52c | intellect 12, spirit 8, stamina 9 |
| 19041 Pratt's Handcrafted Tunic | 2 | 48 / 40 | 65 / 60 | 66s 49c | agility 7, strength 6, stamina 15 |
| 19042 Jangdor's Handcrafted Tunic | 2 | 48 / 40 | 65 / 60 | 66s 76c | agility 7, strength 6, stamina 15 |
| 19114 Highland Bow | 2 | 51 / 46 | 65 / 60 | 54s 52c | agility 5, stamina 4 |
| 19115 Flask of Forest Mojo | 2 | 51 / 46 | 65 / 60 | 54s 52c | intellect 8 |
| 19116 Greenleaf Handwraps | 2 | 50 / 46 | 65 / 60 | 54s 52c | intellect 12, spellPower 12 |
| 19117 Laquered Wooden Plate Legguards | 2 | 50 / 46 | 65 / 60 | 54s 52c | strength 17, stamina 10 |
| 19118 Nature's Breath | 2 | 50 / 46 | 65 / 60 | 54s 52c | intellect 6, stamina 3 |
| 19119 Owlbeast Hide Gloves | 2 | 50 / 44 | 65 / 60 | 54s 52c | intellect 9, spirit 8, stamina 8 |
| 19120 Rune of the Guard Captain | 2 | 51 / 44 | 65 / 60 | 54s 52c | hitRating 10, attackPower 20 |
| 19123 Everwarm Handwraps | 2 | 48 / 45 | 65 / 60 | 54s 52c | intellect 14, manaRegen 6 |
| 19124 Slagplate Leggings | 2 | 48 / 45 | 65 / 60 | 54s 52c | strength 12, stamina 12, defenseRating 5 |
| 19125 Seared Mail Girdle | 2 | 49 / 45 | 65 / 60 | 54s 52c | agility 12, stamina 7 |
| 19126 Slagplate Gauntlets | 2 | 49 / 45 | 65 / 60 | 54s 52c | strength 12, stamina 7 |
| 19127 Charred Leather Tunic | 2 | 50 / 45 | 65 / 60 | 54s 52c | agility 18, stamina 8 |
| 19128 Seared Mail Vest | 2 | 50 / 45 | 65 / 60 | 54s 52c | agility 11, intellect 11, stamina 11 |
| 19129 Everglowing Robe | 2 | 49 / 30 | 65 / 60 | 87s 16c | intellect 10, spirit 11, spellPower 13 |
| 19141 Luffa | 2 | 50 / 45 | 65 / 60 | 54s 52c |  |
| 19808 Rockhide Strongfish | 2 | 45 / 40 | 65 / 60 | 1g 95s 6c | stamina 9 |
| 19969 Nat Pagle's Extreme Anglin' Boots | 2 | 40 / 35 | 65 / 60 | 54s 52c | stamina 12 |
| 19972 Lucky Fishing Hat | 2 | 40 / 30 | 65 / 60 | 54s 52c | stamina 15 |
| 20640 Southsea Head Bucket | 2 | 45 / 40 | 65 / 60 | 56s 21c | strength 6, stamina 15, defenseRating 6 |
| 20641 Southsea Mojo Boots | 2 | 45 / 40 | 65 / 60 | 54s 52c | intellect 12, spellPower 8 |
| 20642 Antiquated Nobleman's Tunic | 2 | 47 / 42 | 65 / 60 | 54s 52c | intellect 11, stamina 10, spellPower 13 |
| 20643 Undercity Reservist's Cap | 2 | 47 / 42 | 65 / 60 | 54s 52c | agility 11, strength 10, stamina 10 |
| 21311 Earth Warder's Vest | 2 | 48 / 45 | 65 / 60 | 54s 52c | intellect 18, manaRegen 10 |
| 21312 Belt of the Den Watcher | 2 | 48 / 45 | 65 / 60 | 54s 52c | stamina 6, attackPower 24 |
| 21316 Leggings of the Ursa | 2 | 55 / 45 | 65 / 60 | 1g 80s 94c | strength 17, critRating 14 |
| 21317 Helm of the Pathfinder | 2 | 55 / 45 | 65 / 60 | 97s 30c | stamina 17, critRating 14 |
| 24118 Signet of Argas | 2 | 32 / 27 | 65 / 60 | 30s 0c | agility 7, stamina 3 |
| 24119 Band of Argas | 2 | 32 / 27 | 65 / 60 | 30s 0c | strength 5, stamina 4 |
| 24120 Seal of Argas | 2 | 32 / 27 | 65 / 60 | 30s 0c | intellect 4, spellPower 9 |
| 25878 Dusksteel Throwing Knife | 2 | 52 / 50 | 65 / 60 | 54s 52c |  |
| 29200 Falfindel's Blaster | 2 | 31 / 23 | 65 / 60 | 75s 90c |  |
| 32378 Silver Star | 2 | 37 / 30 | 65 / 60 | 19c |  |
| 33228 Crimson Tunic | 2 | 36 / 30 | 65 / 60 | 54s 52c | intellect 16, spirit 10 |
| 33229 Mordant's Travel Tunic | 2 | 36 / 30 | 65 / 60 | 54s 52c | intellect 14, stamina 9 |
| 33230 Leggings of the Long Road | 2 | 39 / 30 | 65 / 60 | 54s 52c | intellect 8, stamina 12 |
| 33231 Oversized Stonemaul Hood | 2 | 40 / 35 | 65 / 60 | 54s 52c | intellect 14, spirit 10 |
| 33232 Journeyman's Cowl | 2 | 37 / 32 | 65 / 60 | 54s 52c | intellect 13, stamina 8 |
| 33233 Cobalt-threaded Gloves | 2 | 40 / 35 | 65 / 60 | 54s 52c | intellect 6, stamina 9 |
| 33235 Journeyman's Epaulets | 2 | 40 / 37 | 65 / 60 | 25s 79c | intellect 13, spirit 8 |
| 33237 Brogg's Battle Harness | 2 | 40 / 35 | 65 / 60 | 54s 52c | agility 12, stamina 8 |
| 33239 Marshwarden's Tunic | 2 | 40 / 35 | 65 / 60 | 54s 52c | strength 15, intellect 4 |
| 33240 Grimtotem Earthbinder's Tunic | 2 | 39 / 35 | 65 / 60 | 54s 52c | intellect 16, spirit 11 |
| 33241 Oiled Leather Leggings | 2 | 40 / 37 | 65 / 60 | 54s 52c | agility 10, strength 11 |
| 33242 Raptorhide Legguards | 2 | 40 / 35 | 65 / 60 | 54s 52c | intellect 18, spirit 7 |
| 33243 Skirmisher's Cover | 2 | 39 / 30 | 65 / 60 | 54s 52c | agility 14, stamina 6 |
| 33244 The Wanderer's Cover | 2 | 39 / 35 | 65 / 60 | 54s 52c | strength 11, stamina 10 |
| 33245 Grimsby's Gaudy Girdle | 2 | 36 / 30 | 65 / 60 | 49s 87c | agility 9, stamina 5 |
| 33247 Swift Wind Spaulders | 2 | 36 / 30 | 65 / 60 | 54s 52c | agility 11, stamina 3 |
| 33248 Crested Shoulderpads | 2 | 37 / 33 | 65 / 60 | 54s 52c | intellect 13, spirit 7 |
| 33249 Boots of the Skirmisher | 2 | 37 / 32 | 65 / 60 | 54s 52c | agility 8, stamina 7 |
| 33250 Archer's Wristguard | 2 | 37 / 33 | 65 / 60 | 54s 52c | agility 6, stamina 5 |
| 33251 Steel-banded Hauberk | 2 | 39 / 30 | 65 / 60 | 65s 51c | strength 11, stamina 10 |
| 33252 Gleaming Scale Breastplate | 2 | 37 / 33 | 65 / 60 | 54s 52c | strength 12, intellect 7 |
| 33253 Golden Helm | 2 | 36 / 30 | 65 / 60 | 54s 52c | agility 7, strength 11 |
| 33255 Rustproof Waistguard | 2 | 40 / 35 | 65 / 60 | 54s 52c | strength 8, stamina 8 |
| 33256 Refitted Bruiser Gauntlets | 2 | 40 / 35 | 65 / 60 | 54s 52c | strength 5, stamina 10 |
| 33257 Scaled Marshwalkers | 2 | 36 / 30 | 65 / 60 | 54s 52c | intellect 7, stamina 8 |
| 33258 Protective Engineer's Leggings | 2 | 40 / 35 | 65 / 60 | 60s 96c | strength 11, intellect 10 |
| 33259 Crimson Barbut | 2 | 38 / 32 | 65 / 60 | 54s 52c | strength 13, stamina 5 |
| 33260 Spellbound Cloak | 2 | 39 / 35 | 65 / 60 | 54s 52c | intellect 9, stamina 5 |
| 33261 Destroyer's Cloak | 2 | 39 / 35 | 65 / 60 | 54s 52c | agility 6, strength 6 |
| 33262 Morlann's Seal | 2 | 39 / 35 | 65 / 60 | 54s 52c | intellect 8, stamina 5 |
| 33263 Raptor Eye Ring | 2 | 40 / 35 | 65 / 60 | 54s 52c | agility 7, stamina 4 |
| 33264 Glowing Tourmaline Ring | 2 | 38 / 30 | 65 / 60 | 54s 52c | spirit 5, stamina 7 |
| 33265 Pendant of Ferocity | 2 | 37 / 33 | 65 / 60 | 54s 52c | strength 5, stamina 6 |
| 33266 Book of the Adept | 2 | 37 / 33 | 65 / 60 | 54s 52c | intellect 6, spirit 5 |
| 33267 Fleshripper | 2 | 38 / 32 | 65 / 60 | 88s 30c | agility 7, stamina 4 |
| 33268 Bone Dirk | 2 | 38 / 30 | 65 / 60 | 99s 97c | agility 9, stamina 2 |
| 33269 Bejeweled Dagger | 2 | 37 / 33 | 65 / 60 | 78s 57c | intellect 9, spirit 6 |
| 33270 Mariner's Sword | 2 | 38 / 32 | 65 / 60 | 89s 23c | agility 6, strength 4 |
| 33271 Battlecaster's Edge | 2 | 40 / 37 | 65 / 60 | 78s 27c | intellect 5, stamina 8 |
| 33272 Biting Axe | 2 | 38 / 30 | 65 / 60 | 94s 19c | agility 6, strength 4 |
| 33273 Seasoned Marshwood Bow | 2 | 39 / 35 | 65 / 60 | 59s 32c | agility 4, stamina 2 |
| 33274 Mercenary's Crossbow | 2 | 37 / 32 | 65 / 60 | 58s 40c | strength 3, stamina 4 |
| 157018 Sharpened Pitchfork | 2 | 19 / 14 | 65 / 60 | 7s 1c | critRating 17 |
| 157019 Gnoll Cleaver | 2 | 19 / 14 | 65 / 60 | 27s 35c | agility 8 |
| 157020 Tarnished Wedding Band | 2 | 19 / 14 | 65 / 60 | 11s 90c | spellPower 11 |
| 221302 Whelp Gloves | 2 | 18 / 10 | 65 / 60 | 5s 0c | agility 7, strength 5 |
| 221304 Steady Gloves | 2 | 20 / 10 | 65 / 60 | 5s 0c | stamina 7, hasteRating 2, spellPower 7 |
| 221306 Wolfmane Wristwraps | 2 | 20 / 10 | 65 / 60 | 5s 0c | agility 5, stamina 5 |
| 222310 Craftman's Trousers | 2 | 20 / 10 | 65 / 60 | 5s 0c | agility 8, strength 8 |
| 225311 Cleric's Boots | 2 | 21 / 10 | 65 / 60 | 5s 0c | spirit 2, stamina 9, spellPower 5 |
| 355139 Huntsman's Gloves | 2 | 27 / 22 | 65 / 60 | 0c | agility 6, stamina 6, attackPower 9 |
| 355140 Dragonmaw Treads | 2 | 27 / 22 | 65 / 60 | 0c | strength 8, critRating 8 |
| 355141 Bracers of Burndural | 2 | 27 / 22 | 65 / 60 | 0c | stamina 7, hitRating 7 |
| 355142 Seer's Cowl | 2 | 27 / 22 | 65 / 60 | 0c | intellect 11, stamina 7, spellPower 11 |
| 355151 Woven Band | 2 | 22 / 17 | 65 / 60 | 0c | agility 5, hitRating 5, critRating 5 |
| 355152 Theramore Signet | 2 | 22 / 17 | 65 / 60 | 0c | strength 5, critRating 5, expertiseRating 5 |
| 355153 Spellstone Ring | 2 | 22 / 17 | 65 / 60 | 0c | intellect 6, critRating 6, spellPower 6 |
| 355154 Thorned Circlet | 2 | 22 / 17 | 65 / 60 | 0c | spirit 5, hasteRating 5, spellPower 5 |
| 406010 Sneeds Sawed-Off | 2 | 22 / 18 | 65 / 60 | 42s 30c | agility 4, intellect 2 |
| 559176 Tempered Steel Sword | 2 | 7 / 3 | 65 / 60 | 57s 52c | agility 5, strength 5 |
| 559177 Grim Mace | 2 | 7 / 3 | 65 / 60 | 9s 67c |  |
| 559178 Murderer's Dagger | 2 | 7 / 3 | 65 / 60 | 15s 15c |  |
| 559179 Devious Hunter's Bow | 2 | 7 / 3 | 65 / 60 | 12s 90c |  |
| 559180 Oathbound Greatsword | 2 | 3 / 3 | 65 / 60 | 12s 40c |  |
| 559181 Wandering Mystic's Staff | 2 | 7 / 3 | 65 / 60 | 15s 79c |  |
| 559184 Great Executioner's Axe | 2 | 7 / 3 | 65 / 60 | 12s 40c |  |
| 559185 Shotgun of Lethal Wit | 2 | 7 / 3 | 65 / 60 | 12s 90c |  |
| 559186 Heavy Mace of Martyrdom | 2 | 7 / 3 | 65 / 60 | 12s 40c |  |
| 1252803 Surplus Guard Shield | 2 | 24 / 19 | 65 / 60 | 37s 13c | stamina 8 |
| 2061076 Vazul's Whispershade Blindfold  | 2 | 45 / 40 | 65 / 60 | 1g 2s 23c | agility 4, strength 3, intellect 5, stamina 6, critRating 7, spellPower 5 |
| 2063769 Sandswept Garment | 2 | 50 / 45 | 65 / 60 | 48s 68c |  |
| 2063774 Faded Enclave Shirt | 2 | 64 / 59 | 65 / 60 | 54s 52c |  |
| 2067258 Mystic Whispershade Belt | 2 | 45 / 40 | 65 / 60 | 72s 52c | agility 3, strength 3, intellect 4, stamina 4, critRating 5, spellPower 4 |
| 2072023 Spiritbound Whispershade Bindings | 2 | 45 / 40 | 65 / 60 | 60s 74c | agility 2, strength 2, intellect 3, stamina 4, critRating 5, spellPower 3 |
| 2075068 Felshade Shiv | 2 | 36 / 31 | 65 / 60 | 89s 30c | agility 3, stamina 3, critRating 3, attackPower 4 |
| 2302003 Calmwind Leggings | 2 | 8 / 3 | 65 / 60 | 4s 85c | intellect 12, spirit 12 |
| 2302004 Prairie Bracers | 2 | 8 / 3 | 65 / 60 | 4s 52c | stamina 5, hasteRating 5 |
| 2302005 Thunderhorn Boots | 2 | 8 / 3 | 65 / 60 | 4s 37c | strength 6, stamina 6 |
| 2302006 Loop of the Plains | 2 | 5 / 3 | 65 / 60 | 4s 76c | stamina 8 |
| 2302007 Totemcaller's Vestments | 2 | 9 / 4 | 65 / 60 | 3s 67c | intellect 15, stamina 8 |
| 2302008 Kodo Jerkin | 2 | 9 / 4 | 65 / 60 | 4s 33c | agility 6, stamina 12 |
| 2302009 Ancestral Hauberk | 2 | 9 / 4 | 65 / 60 | 4s 20c | strength 6, stamina 12 |
| 2302043 Loop of the Frost Hills | 2 | 5 / 3 | 65 / 60 | 4s 34c | stamina 8 |
| 2302044 Red Mesa Ring | 2 | 8 / 3 | 65 / 60 | 4s 94c | stamina 8 |
| 2302045 Inn Town Ring | 2 | 8 / 3 | 65 / 60 | 4s 71c | stamina 8 |
| 2302046 Rotting Band | 2 | 8 / 3 | 65 / 60 | 4s 93c | stamina 8 |
| 2302048 Novice's Coldrobe | 2 | 9 / 4 | 65 / 60 | 4s 16c | intellect 15, stamina 8 |
| 2302049 Apprentice Seer's Robe | 2 | 9 / 4 | 65 / 60 | 4s 23c | intellect 15, stamina 8 |
| 2302050 Stormwind Vestments | 2 | 9 / 4 | 65 / 60 | 2s 88c | intellect 15, stamina 8 |
| 2302051 Undercity Vestments | 2 | 9 / 4 | 65 / 60 | 4s 20c | intellect 15, stamina 8 |
| 2302053 Grizzlehide Jerkin | 2 | 9 / 4 | 65 / 60 | 3s 14c | agility 6, stamina 12 |
| 2302054 Raptorhide Jerkin | 2 | 9 / 4 | 65 / 60 | 3s 52c | agility 6, stamina 12 |
| 2302055 Goldshire Jerkin | 2 | 9 / 4 | 65 / 60 | 3s 57c | agility 6, stamina 12 |
| 2302056 Duskbat Jerkin | 2 | 9 / 4 | 65 / 60 | 3s 66c | agility 6, stamina 12 |
| 2302058 Stoutforge Hauberk | 2 | 9 / 4 | 65 / 60 | 3s 73c | strength 6, stamina 12 |
| 2302059 Stonefist Hauberk | 2 | 9 / 4 | 65 / 60 | 4s 87c | strength 6, stamina 12 |
| 2302060 Defender's Hauberk | 2 | 9 / 4 | 65 / 60 | 3s 97c | strength 6, stamina 12 |
| 2302061 Forsaken Defender's Hauberk | 2 | 9 / 4 | 65 / 60 | 4s 16c | strength 6, stamina 12 |
| 3595661 Handcrafted Crossbow | 2 | 15 / 17 | 65 / 60 | 62s 78c | agility 2, attackPower 8 |
| 4050664 Hewer of Afyllian | 2 | 59 / 54 | 65 / 60 | 93s 54c | strength 6, stamina 8 |
| 4050666 Staff of Nesrixia | 2 | 59 / 54 | 65 / 60 | 66s 33c | intellect 16, stamina 8, hasteRating 5, spellPower 42 |
| 4050667 Hewer of Afyllian | 2 | 59 / 54 | 65 / 60 | 68s 13c | strength 11, stamina 15 |
| 4050804 Flameweaving Staff | 2 | 63 / 58 | 65 / 60 | 78s 50c | intellect 17, stamina 8, hasteRating 6, spellPower 45 |
| 4050805 Ilvission's Cleaver | 2 | 63 / 58 | 65 / 60 | 82s 66c | strength 12, stamina 16 |
| 4050806 Ilvission's Ripper | 2 | 63 / 58 | 65 / 60 | 79s 80c | strength 12, stamina 16 |
| 4050807 Enocia's Cutter | 2 | 63 / 58 | 65 / 60 | 81s 59c | strength 5, stamina 7 |
| 4050808 Enocia's Bastion | 2 | 63 / 58 | 65 / 60 | 77s 54c | strength 5, stamina 7 |
| 4050809 Shadowtwisting Staff | 2 | 63 / 58 | 65 / 60 | 75s 87c | intellect 17, stamina 8, hasteRating 6, spellPower 45 |
| 4050874 Dragon Tender's Spaulders | 2 | 28 / 23 | 65 / 60 | 58s 15c | strength 6, stamina 9 |
| 4050875 Dragon Tender's Harness | 2 | 28 / 23 | 65 / 60 | 63s 30c | strength 8, stamina 11 |
| 4050876 Dragon Tender's Belt | 2 | 28 / 23 | 65 / 60 | 39s 5c | strength 7, stamina 7 |
| 4050877 Dragon Tender's Pants | 2 | 28 / 23 | 65 / 60 | 71s 48c | strength 7, stamina 11 |
| 4050878 Dragon Tender's Cuffs | 2 | 28 / 23 | 65 / 60 | 33s 45c | strength 7, stamina 7 |
| 4050879 Dragon Tender's Mace | 2 | 28 / 23 | 65 / 60 | 1g 4s 45c | strength 4, stamina 7 |
| 500828 Caretaker's Mantle | 2 | 55 / 50 | 60 / 55 | 1g 29s 42c | intellect 9, stamina 6, critRating 7, spellPower 9 |
| 500829 Highborne's Tunic of Mourning | 2 | 55 / 50 | 60 / 55 | 1g 83s 8c | agility 8, stamina 8, hasteRating 7, attackPower 12 |
| 500830 Arcane-Infused Leggings | 2 | 55 / 50 | 60 / 55 | 1g 53s 63c | agility 8, stamina 8, critRating 8, attackPower 11 |
| 500831 Engraved Greaves | 2 | 55 / 50 | 60 / 55 | 1g 17s 27c | strength 5, stamina 6, critRating 6, attackPower 9 |
| 500833 Grave-Bound Wraps | 2 | 55 / 50 | 60 / 55 | 1g 7s 41c | intellect 7, stamina 5, hasteRating 4, spellPower 6 |
| 500834 Ornate Shoulderpads of Eld | 2 | 55 / 50 | 60 / 55 | 1g 43s 40c | agility 6, stamina 6, hasteRating 6, attackPower 10 |
| 500835 Thel'dralor Protector's Crown | 2 | 55 / 50 | 60 / 55 | 1g 51s 58c | agility 7, stamina 7, hasteRating 7, attackPower 11 |
| 500836 Forgotten Spirit's Gauntlets | 2 | 55 / 50 | 60 / 55 | 1g 8s 52c | strength 5, stamina 6, hasteRating 5, attackPower 9 |
| 500837 Embroidered Highborne Robes | 2 | 55 / 50 | 60 / 55 | 1g 77s 11c | intellect 12, stamina 8, critRating 8, spellPower 11 |
| 500843 Silver Embroidered Sash | 2 | 55 / 50 | 60 / 55 | 1g 23s 75c | intellect 8, stamina 6, critRating 6, spellPower 8 |
| 500844 Highborne Bangles | 2 | 55 / 50 | 60 / 55 | 1g 14s 90c | agility 6, stamina 6, hitRating 7, attackPower 9 |
| 500845 Decayed Spaulders | 2 | 55 / 50 | 60 / 55 | 1g 40s 34c | intellect 9, stamina 6, critRating 7, hasteRating 6 |
| 500846 Ancient Sentinel Leggaurds | 2 | 55 / 50 | 60 / 55 | 1g 61s 22c | strength 7, stamina 8, hitRating 9, attackPower 11 |
| 500847 Faded Ranger's Gloves | 2 | 55 / 50 | 60 / 55 | 1g 8s 6c | intellect 8, stamina 6, hasteRating 5, spellPower 8 |
| 500848 Hood of Ancient Paths | 2 | 55 / 50 | 60 / 55 | 1g 39s 75c | intellect 11, stamina 7, critRating 7, spellPower 10 |
| 500849 Elune-Blessed Walkers | 2 | 55 / 50 | 60 / 55 | 1g 11s 46c | agility 6, stamina 6, critRating 6, attackPower 9 |
| 500850 Highborne's Chainmail | 2 | 55 / 50 | 60 / 55 | 1g 87s 4c | agility 8, stamina 8, hasteRating 7, attackPower 12 |
| 500851 Rusted Azsharan Spaulders | 2 | 55 / 50 | 60 / 55 | 1g 45s 2c | strength 6, stamina 6, attackPower 10, armorPenetrationRating 6 |
| 500852 Bands of the Divine Follower | 2 | 55 / 50 | 60 / 55 | 98s 74c | intellect 7, stamina 5, critRating 5, spellPower 6 |
| 500853 Architect's Apron | 2 | 55 / 50 | 60 / 55 | 1g 75s 14c | intellect 11, stamina 8, hasteRating 7, spellPower 10 |
| 500854 Dusty Belt | 2 | 55 / 50 | 60 / 55 | 1g 10s 80c | agility 6, stamina 6, critRating 6, attackPower 9 |
| 500855 Bracelets of Eld | 2 | 55 / 50 | 60 / 55 | 92s 71c | agility 5, stamina 5, hasteRating 4, attackPower 7 |
| 500856 Ancient Headdress | 2 | 55 / 50 | 60 / 55 | 1g 58s 56c | strength 6, stamina 7, critRating 7, attackPower 11 |
| 500857 Highborne Shoulderguards | 2 | 55 / 50 | 60 / 55 | 1g 31s 82c | intellect 9, stamina 6, hasteRating 6, spellPower 9 |
| 500858 Lowborn's Shirt | 2 | 55 / 50 | 60 / 55 | 1g 89s 84c | intellect 12, stamina 8, hasteRating 7, spellPower 11 |
| 500859 Groundskeeper's Wraps | 2 | 55 / 50 | 60 / 55 | 1g 20s 37c | agility 6, stamina 6, critRating 6, attackPower 9 |
| 500860 Satyr Stompers | 2 | 55 / 50 | 60 / 55 | 1g 13s 8c | agility 6, stamina 6, hasteRating 5, attackPower 9 |
| 500861 Decorative Legguards | 2 | 55 / 50 | 60 / 55 | 1g 63s 12c | strength 7, stamina 8, critRating 8, spellPower 10 |
| 500862 Ornamental Circlet | 2 | 55 / 50 | 60 / 55 | 1g 59s 31c | intellect 11, stamina 7, hasteRating 7, spellPower 10 |
| 450580 Ribchaser's Loop | 2 | 23 / 18 | 28 / 26 | 8s 36c | spirit 1, stamina 1, attackPower 1 |
| 450683 Edan's Stripe | 2 | 12 / 7 | 17 / 16 | 2s 87c | stamina 2, hasteRating 2 |
| 559187 Cruel-Edged Axe | 2 | 7 / 3 | 16 / 15 | 1s 67c | agility 1, strength 1 |
| 500659 Ironhew's Spare Chopper | 2 | 10 / 5 | 15 / 14 | 4s 63c | strength 2, stamina 2 |
| 500814 Goldshire Traveler's Boots | 2 | 10 / 5 | 15 / 14 | 1s 65c | intellect 2, spellPower 2 |
| 500815 Defias Turncoat's Jerkin | 2 | 10 / 5 | 15 / 14 | 2s 63c | agility 2, attackPower 4 |
| 500816 Supply Runner's Pants | 2 | 10 / 5 | 15 / 14 | 2s 48c | strength 2, attackPower 3 |
| 500813 Melika's Ring | 2 | 10 / 5 | 11 / 10 | 83c | intellect 3 |
