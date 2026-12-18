# Role icons

Written by `npm run data:icons` (step 5 of `npm run update`): `public/icons/role_<role>.png`, cut from
the group finder's role texture where the client's `GetTexCoordsForRole` (else the game's) puts each
role. To use another texture for a role, name it in `config/role-icons.json`, e.g.
`{ "support": "Interface\\Icons\\Spell_Holy_PowerInfusion" }`.

| Role | Source | Size |
| --- | --- | --- |
| tank | `Interface\LFGFrame\UI-LFG-ICON-ROLES (TANK)` | 76×76 |
| healer | `Interface\LFGFrame\UI-LFG-ICON-ROLES (HEALER)` | 76×76 |
| damage | `Interface\LFGFrame\UI-LFG-ICON-ROLES (DAMAGER)` | 76×76 |
| support | `Interface\Icons\Ability_Warrior_RallyingCry.blp` | 64×64 |

## GetTexCoordsForRole in the client

Not found in the group finder's Lua; the game's cells are used.

## Textures named for a role or support

- `Interface\AddOns\AwAddons\Textures\BCNew\DamageRole.blp`
- `Interface\AddOns\AwAddons\Textures\BCNew\HealerRole.blp`
- `Interface\AddOns\AwAddons\Textures\BCNew\tankRole.blp`
- `Interface\FrameGeneral\uiframeroleicons.blp`
- `Interface\LFGFrame\LFGRole.blp`
- `Interface\LFGFrame\LFGRole_BW.blp`
- `Interface\LFGFrame\LFGRole_Green.blp`
- `Interface\LFGFrame\UI-LFG-ICON-PORTRAITROLES.blp`
- `Interface\LFGFrame\UI-LFG-ICON-ROLES.blp`
- `Interface\LFGFrame\UI-LFG-ICONS-ROLEBACKGROUNDS.blp`
- `Interface\Tutorials\Dungeon_Finder_Select_Role.blp`

## Lua lines naming a "SUPPORT" role

None.
