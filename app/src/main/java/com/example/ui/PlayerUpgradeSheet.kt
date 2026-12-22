package com.example.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.DirectionsRun
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.BatteryChargingFull
import androidx.compose.material.icons.rounded.Bolt
import androidx.compose.material.icons.rounded.CameraAlt
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.EmojiEvents
import androidx.compose.material.icons.rounded.Favorite
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.FlashOn
import androidx.compose.material.icons.rounded.FlashlightOn
import androidx.compose.material.icons.rounded.Handshake
import androidx.compose.material.icons.rounded.Map
import androidx.compose.material.icons.rounded.MonetizationOn
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material.icons.rounded.Radar
import androidx.compose.material.icons.rounded.Save
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.Shield
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material.icons.rounded.Storefront
import androidx.compose.material.icons.rounded.Style
import androidx.compose.material.icons.rounded.VisibilityOff
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.minimumInteractiveComponentSize
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.player.AccDef
import com.example.player.BeamDef
import com.example.player.HairDef
import com.example.player.PerkDef
import com.example.player.PlayerCatalog
import com.example.player.PlayerUpgradeState
import com.example.player.SkillDef
import com.example.player.SkinDef
import com.example.player.skillUpgradeCost
import com.example.player.toPersian
import com.example.ui.theme.FlashBlue
import com.example.ui.theme.LanternGold
import com.example.ui.theme.NightBackground
import com.example.ui.theme.NightOutline
import com.example.ui.theme.NightSurface
import com.example.ui.theme.NightSurfaceElevated
import com.example.ui.theme.NightSurfaceVariant
import com.example.ui.theme.StealthGreen
import com.example.ui.theme.TextMuted
import com.example.ui.theme.TextPrimary
import com.example.ui.theme.TextSecondary

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun PlayerUpgradeSheet(
    state: PlayerUpgradeState,
    onDismiss: () -> Unit,
    onUpgradeSkill: (String) -> Unit,
    onUnlockPerk: (String) -> Unit,
    onSelectSkin: (String) -> Unit,
    onSelectHair: (String) -> Unit,
    onUpgradeMap: () -> Unit,
    onSelectAcc: (String) -> Unit,
    onSelectBeam: (String) -> Unit,
    onOpenAchievements: () -> Unit,
    onOpenShop: () -> Unit,
    onOpenSaves: () -> Unit,
    onOpenGfx: () -> Unit,
) {
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = sheetState,
        containerColor = NightSurface,
        contentColor = TextPrimary,
        dragHandle = {
            Box(
                modifier = Modifier
                    .padding(top = 12.dp, bottom = 6.dp)
                    .size(width = 44.dp, height = 4.dp)
                    .clip(CircleShape)
                    .background(NightOutline),
            )
        },
        modifier = Modifier.testTag("player_upgrade_sheet"),
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .widthIn(max = 600.dp)
                .align(Alignment.CenterHorizontally)
                .navigationBarsPadding()
                .padding(horizontal = 16.dp)
                .padding(bottom = 18.dp),
        ) {
            UpgradeSheetHeader(
                level = state.level,
                points = state.points,
                hp = state.hp,
                maxHp = state.maxHp,
                onDismiss = onDismiss,
            )

            Spacer(modifier = Modifier.height(12.dp))
            HorizontalDivider(color = NightOutline.copy(alpha = 0.6f))

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
                    .padding(top = 14.dp, bottom = 8.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                StatusSummaryStrip(state = state)

                QuickActionsRow(
                    onOpenShop = onOpenShop,
                    onOpenSaves = onOpenSaves,
                    onOpenGfx = onOpenGfx,
                )

                Surface(
                    onClick = onOpenAchievements,
                    shape = RoundedCornerShape(14.dp),
                    color = LanternGold.copy(alpha = 0.14f),
                    border = BorderStroke(1.dp, LanternGold.copy(alpha = 0.5f)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 48.dp)
                        .testTag("open_achievements_button"),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.EmojiEvents,
                            contentDescription = stringResource(R.string.open_ach_label),
                            tint = LanternGold,
                            modifier = Modifier.size(22.dp),
                        )
                        Text(
                            text = stringResource(R.string.open_ach_label),
                            style = MaterialTheme.typography.titleSmall,
                            color = LanternGold,
                            modifier = Modifier.weight(1f),
                        )
                        Text(
                            text = "${state.achCount.toPersian()}/${state.achTotal.toPersian()}",
                            style = MaterialTheme.typography.labelLarge,
                            color = TextPrimary,
                        )
                    }
                }

                SectionLabel(
                    icon = Icons.Rounded.Map,
                    text = stringResource(R.string.equipment_section),
                )

                MapUpgradeCard(
                    mapLv = state.mapLv,
                    points = state.points,
                    inPlay = state.inPlay,
                    onUpgrade = onUpgradeMap,
                )

                Spacer(modifier = Modifier.height(4.dp))
                SectionLabel(
                    icon = Icons.Rounded.Bolt,
                    text = stringResource(R.string.skills_section),
                )

                PlayerCatalog.skills.forEach { skill ->
                    SkillUpgradeCard(
                        skill = skill,
                        level = state.skillLevel(skill.id),
                        points = state.points,
                        onUpgrade = { onUpgradeSkill(skill.id) },
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))
                SectionLabel(
                    icon = Icons.Rounded.AutoAwesome,
                    text = stringResource(R.string.perks_section),
                )

                PlayerCatalog.perks.forEach { perk ->
                    PerkUpgradeCard(
                        perk = perk,
                        unlocked = state.hasPerk(perk.id),
                        canAfford = state.points >= perk.cost,
                        onUnlock = { onUnlockPerk(perk.id) },
                    )
                }

                Spacer(modifier = Modifier.height(4.dp))
                SectionLabel(
                    icon = Icons.Rounded.Style,
                    text = stringResource(R.string.appearance_section),
                )

                AppearanceCard(
                    selectedSkin = state.skin,
                    selectedHair = state.hair,
                    selectedAcc = state.acc,
                    selectedBeam = state.beam,
                    onSelectSkin = onSelectSkin,
                    onSelectHair = onSelectHair,
                    onSelectAcc = onSelectAcc,
                    onSelectBeam = onSelectBeam,
                )
            }
        }
    }
}

@Composable
private fun UpgradeSheetHeader(
    level: Int,
    points: Int,
    hp: Int,
    maxHp: Int,
    onDismiss: () -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.weight(1f),
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(
                        Brush.linearGradient(
                            listOf(LanternGold.copy(alpha = 0.25f), NightSurfaceVariant),
                        ),
                    )
                    .border(1.dp, LanternGold.copy(alpha = 0.6f), RoundedCornerShape(14.dp)),
                contentAlignment = Alignment.Center,
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Rounded.Shield,
                        contentDescription = stringResource(R.string.upgrade_level_label, level.toPersian()),
                        tint = LanternGold,
                        modifier = Modifier.size(18.dp),
                    )
                    Text(
                        text = level.toPersian(),
                        style = MaterialTheme.typography.labelSmall,
                        color = LanternGold,
                        fontWeight = FontWeight.Bold,
                    )
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = stringResource(R.string.upgrade_sheet_title),
                    style = MaterialTheme.typography.titleLarge,
                    color = TextPrimary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Surface(
                        color = LanternGold.copy(alpha = 0.16f),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, LanternGold.copy(alpha = 0.45f)),
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.AutoAwesome,
                                contentDescription = null,
                                tint = LanternGold,
                                modifier = Modifier.size(14.dp),
                            )
                            Text(
                                text = stringResource(R.string.upgrade_points_label, points.toPersian()),
                                style = MaterialTheme.typography.labelMedium,
                                color = LanternGold,
                            )
                        }
                    }

                    Text(
                        text = "❤️ ${hp.toPersian()}/${maxHp.toPersian()}",
                        style = MaterialTheme.typography.labelMedium,
                        color = TextSecondary,
                    )
                }
            }
        }

        IconButton(
            onClick = onDismiss,
            modifier = Modifier.testTag("upgrade_close_button"),
        ) {
            Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = stringResource(R.string.close_label),
                tint = TextSecondary,
            )
        }
    }
}

@Composable
private fun SectionLabel(icon: ImageVector, text: String) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
        modifier = Modifier.padding(horizontal = 2.dp),
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = LanternGold,
            modifier = Modifier.size(18.dp),
        )
        Text(
            text = text,
            style = MaterialTheme.typography.titleSmall,
            color = TextPrimary,
        )
    }
}

@Composable
private fun SkillUpgradeCard(
    skill: SkillDef,
    level: Int,
    points: Int,
    onUpgrade: () -> Unit,
) {
    val cost = skillUpgradeCost(level)
    val isMaxed = level >= 5
    val canAfford = !isMaxed && points >= cost

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = NightSurfaceElevated,
        border = BorderStroke(
            width = 1.dp,
            color = if (canAfford) skill.accent.copy(alpha = 0.4f) else NightOutline.copy(alpha = 0.7f),
        ),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("skill_card_${skill.id}"),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(skill.accent.copy(alpha = 0.16f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = skillIcon(skill.id),
                        contentDescription = skill.title,
                        tint = skill.accent,
                        modifier = Modifier.size(22.dp),
                    )
                }

                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = skill.title,
                            style = MaterialTheme.typography.titleSmall,
                            color = TextPrimary,
                        )
                        Text(
                            text = "${level.toPersian()}/۵",
                            style = MaterialTheme.typography.labelSmall,
                            color = skill.accent,
                        )
                    }
                    Text(
                        text = skill.subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            // 5-pip level progress indicator
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                for (i in 1..5) {
                    val activeColor by animateColorAsState(
                        targetValue = if (i <= level) skill.accent else NightSurfaceVariant,
                        animationSpec = tween(durationMillis = 260),
                        label = "pip_$i",
                    )
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(7.dp)
                            .clip(CircleShape)
                            .background(activeColor),
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                Text(
                    text = skill.statPreview(level),
                    style = MaterialTheme.typography.labelMedium,
                    color = skill.accent.copy(alpha = 0.92f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )

                Spacer(modifier = Modifier.width(8.dp))

                Button(
                    onClick = onUpgrade,
                    enabled = canAfford,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isMaxed) NightSurfaceVariant else skill.accent,
                        contentColor = NightBackground,
                        disabledContainerColor = NightSurfaceVariant,
                        disabledContentColor = if (isMaxed) StealthGreen else TextMuted,
                    ),
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("upgrade_skill_${skill.id}"),
                ) {
                    Text(
                        text = if (isMaxed) {
                            stringResource(R.string.upgrade_maxed)
                        } else {
                            stringResource(R.string.upgrade_action, cost.toPersian())
                        },
                        style = MaterialTheme.typography.labelMedium,
                    )
                }
            }
        }
    }
}

@Composable
private fun PerkUpgradeCard(
    perk: PerkDef,
    unlocked: Boolean,
    canAfford: Boolean,
    onUnlock: () -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = NightSurfaceElevated,
        border = BorderStroke(
            width = 1.dp,
            color = when {
                unlocked -> StealthGreen.copy(alpha = 0.55f)
                canAfford -> perk.accent.copy(alpha = 0.45f)
                else -> NightOutline.copy(alpha = 0.7f)
            },
        ),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("perk_card_${perk.id}"),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background((if (unlocked) StealthGreen else perk.accent).copy(alpha = 0.16f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    imageVector = if (perk.id == "sense") Icons.Rounded.Radar else Icons.Rounded.FlashOn,
                    contentDescription = perk.title,
                    tint = if (unlocked) StealthGreen else perk.accent,
                    modifier = Modifier.size(24.dp),
                )
            }

            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                Text(
                    text = perk.title,
                    style = MaterialTheme.typography.titleSmall,
                    color = TextPrimary,
                )
                Text(
                    text = perk.description,
                    style = MaterialTheme.typography.bodySmall,
                    color = TextSecondary,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }

            if (unlocked) {
                Surface(
                    color = StealthGreen.copy(alpha = 0.16f),
                    shape = RoundedCornerShape(10.dp),
                    border = BorderStroke(1.dp, StealthGreen.copy(alpha = 0.5f)),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.Check,
                            contentDescription = null,
                            tint = StealthGreen,
                            modifier = Modifier.size(16.dp),
                        )
                        Text(
                            text = stringResource(R.string.unlocked_label),
                            style = MaterialTheme.typography.labelMedium,
                            color = StealthGreen,
                        )
                    }
                }
            } else {
                Button(
                    onClick = onUnlock,
                    enabled = canAfford,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = perk.accent,
                        contentColor = NightBackground,
                        disabledContainerColor = NightSurfaceVariant,
                        disabledContentColor = TextMuted,
                    ),
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("unlock_perk_${perk.id}"),
                ) {
                    Text(
                        text = stringResource(R.string.unlock_action, perk.cost.toPersian()),
                        style = MaterialTheme.typography.labelMedium,
                    )
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun AppearanceCard(
    selectedSkin: String,
    selectedHair: String,
    selectedAcc: String,
    selectedBeam: String,
    onSelectSkin: (String) -> Unit,
    onSelectHair: (String) -> Unit,
    onSelectAcc: (String) -> Unit,
    onSelectBeam: (String) -> Unit,
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = NightSurfaceElevated,
        border = BorderStroke(1.dp, NightOutline.copy(alpha = 0.7f)),
        modifier = Modifier.fillMaxWidth(),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text(
                text = "لباس و کوله‌پشتی",
                style = MaterialTheme.typography.labelLarge,
                color = TextSecondary,
            )

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                PlayerCatalog.skins.forEach { skin ->
                    SkinSwatchChip(
                        skin = skin,
                        selected = skin.id == selectedSkin,
                        onClick = { onSelectSkin(skin.id) },
                    )
                }
            }

            HorizontalDivider(color = NightOutline.copy(alpha = 0.5f))

            Text(
                text = "رنگ مو",
                style = MaterialTheme.typography.labelLarge,
                color = TextSecondary,
            )

            Row(
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth(),
            ) {
                PlayerCatalog.hairs.forEach { hair ->
                    HairSwatchButton(
                        hair = hair,
                        selected = hair.id == selectedHair,
                        onClick = { onSelectHair(hair.id) },
                    )
                }
            }

            HorizontalDivider(color = NightOutline.copy(alpha = 0.5f))

            Text(
                text = stringResource(R.string.acc_label),
                style = MaterialTheme.typography.labelLarge,
                color = TextSecondary,
            )

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                PlayerCatalog.accs.forEach { acc ->
                    AccChip(
                        acc = acc,
                        selected = acc.id == selectedAcc,
                        onClick = { onSelectAcc(acc.id) },
                    )
                }
            }

            HorizontalDivider(color = NightOutline.copy(alpha = 0.5f))

            Text(
                text = stringResource(R.string.beam_label),
                style = MaterialTheme.typography.labelLarge,
                color = TextSecondary,
            )

            FlowRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                PlayerCatalog.beams.forEach { beam ->
                    BeamChip(
                        beam = beam,
                        selected = beam.id == selectedBeam,
                        onClick = { onSelectBeam(beam.id) },
                    )
                }
            }
        }
    }
}

@Composable
private fun AccChip(
    acc: AccDef,
    selected: Boolean,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(12.dp),
        color = if (selected) LanternGold.copy(alpha = 0.16f) else NightSurfaceVariant,
        border = BorderStroke(
            width = if (selected) 1.5.dp else 1.dp,
            color = if (selected) LanternGold else NightOutline,
        ),
        modifier = Modifier
            .heightIn(min = 48.dp)
            .testTag("acc_chip_${acc.id}"),
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
        ) {
            Text(
                text = acc.name,
                style = MaterialTheme.typography.labelMedium,
                color = if (selected) LanternGold else TextSecondary,
            )
        }
    }
}

@Composable
private fun BeamChip(
    beam: BeamDef,
    selected: Boolean,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(12.dp),
        color = if (selected) beam.color.copy(alpha = 0.16f) else NightSurfaceVariant,
        border = BorderStroke(
            width = if (selected) 1.5.dp else 1.dp,
            color = if (selected) beam.color else NightOutline,
        ),
        modifier = Modifier
            .heightIn(min = 48.dp)
            .testTag("beam_chip_${beam.id}"),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(beam.color)
                    .border(1.dp, NightOutline, CircleShape),
            )
            Text(
                text = beam.name,
                style = MaterialTheme.typography.labelMedium,
                color = if (selected) TextPrimary else TextSecondary,
            )
        }
    }
}

@Composable
private fun SkinSwatchChip(
    skin: SkinDef,
    selected: Boolean,
    onClick: () -> Unit,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(12.dp),
        color = if (selected) skin.accent.copy(alpha = 0.14f) else NightSurfaceVariant,
        border = BorderStroke(
            width = if (selected) 1.5.dp else 1.dp,
            color = if (selected) skin.accent else NightOutline,
        ),
        modifier = Modifier
            .heightIn(min = 48.dp)
            .testTag("skin_chip_${skin.id}"),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Box(
                modifier = Modifier
                    .size(22.dp)
                    .clip(CircleShape)
                    .background(skin.primary)
                    .border(2.dp, skin.accent, CircleShape),
                contentAlignment = Alignment.Center,
            ) {
                if (selected) {
                    Icon(
                        imageVector = Icons.Rounded.Check,
                        contentDescription = null,
                        tint = skin.accent,
                        modifier = Modifier.size(13.dp),
                    )
                }
            }
            Text(
                text = skin.name,
                style = MaterialTheme.typography.labelMedium,
                color = if (selected) TextPrimary else TextSecondary,
            )
        }
    }
}

@Composable
private fun HairSwatchButton(
    hair: HairDef,
    selected: Boolean,
    onClick: () -> Unit,
) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .minimumInteractiveComponentSize()
            .clip(RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 6.dp, vertical = 4.dp)
            .testTag("hair_chip_${hair.id}"),
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(CircleShape)
                .background(hair.color)
                .border(
                    width = if (selected) 2.5.dp else 1.dp,
                    color = if (selected) LanternGold else NightOutline,
                    shape = CircleShape,
                ),
            contentAlignment = Alignment.Center,
        ) {
            if (selected) {
                Icon(
                    imageVector = Icons.Rounded.Check,
                    contentDescription = hair.name,
                    tint = Color.White,
                    modifier = Modifier.size(16.dp),
                )
            }
        }
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = hair.name,
            style = MaterialTheme.typography.labelSmall,
            color = if (selected) LanternGold else TextSecondary,
        )
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun StatusSummaryStrip(state: PlayerUpgradeState) {
    val batAccent = when {
        state.bat <= 20 -> Color(0xFFEF5350)
        state.bat <= 50 -> LanternGold
        else -> StealthGreen
    }
    val fearAccent = when {
        state.fear >= 75 -> Color(0xFFEF5350)
        state.fear >= 45 -> LanternGold
        else -> FlashBlue
    }
    FlowRow(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("status_summary_strip"),
    ) {
        StatusPill(
            icon = Icons.Rounded.Schedule,
            text = stringResource(R.string.stat_clock, state.clock, state.phase),
            accent = FlashBlue,
        )
        StatusPill(
            icon = Icons.Rounded.Psychology,
            text = stringResource(R.string.stat_fear, state.fear.toPersian()),
            accent = fearAccent,
        )
        StatusPill(
            icon = Icons.Rounded.BatteryChargingFull,
            text = stringResource(R.string.stat_battery, state.bat.toPersian()),
            accent = batAccent,
        )
        StatusPill(
            icon = Icons.Rounded.CameraAlt,
            text = stringResource(R.string.stat_photos, state.photos.toPersian()),
            accent = FlashBlue,
        )
        StatusPill(
            icon = Icons.Rounded.Flag,
            text = stringResource(R.string.stat_endings, state.endingsFound.toPersian()),
            accent = LanternGold,
        )
        StatusPill(
            icon = Icons.Rounded.EmojiEvents,
            text = stringResource(R.string.stat_ach, state.achCount.toPersian(), state.achTotal.toPersian()),
            accent = LanternGold,
        )
        StatusPill(
            icon = Icons.Rounded.MonetizationOn,
            text = stringResource(R.string.stat_coins, state.coins.toPersian()),
            accent = StealthGreen,
        )
        if (state.ngPlus > 0) {
            StatusPill(
                icon = Icons.Rounded.AutoAwesome,
                text = stringResource(R.string.stat_ngp, state.ngPlus.toPersian()),
                accent = LanternGold,
            )
        }
        if (state.ally.isNotEmpty() || state.trust > 0) {
            StatusPill(
                icon = Icons.Rounded.Handshake,
                text = stringResource(R.string.stat_trust, state.trust.toPersian()),
                accent = StealthGreen,
            )
        }
    }
}

@Composable
private fun QuickActionsRow(
    onOpenShop: () -> Unit,
    onOpenSaves: () -> Unit,
    onOpenGfx: () -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        QuickActionChip(
            icon = Icons.Rounded.Storefront,
            label = stringResource(R.string.quick_shop),
            accent = StealthGreen,
            testTag = "quick_shop_button",
            onClick = onOpenShop,
            modifier = Modifier.weight(1f),
        )
        QuickActionChip(
            icon = Icons.Rounded.Save,
            label = stringResource(R.string.quick_saves),
            accent = FlashBlue,
            testTag = "quick_saves_button",
            onClick = onOpenSaves,
            modifier = Modifier.weight(1f),
        )
        QuickActionChip(
            icon = Icons.Rounded.Speed,
            label = stringResource(R.string.quick_fps),
            accent = LanternGold,
            testTag = "quick_fps_button",
            onClick = onOpenGfx,
            modifier = Modifier.weight(1f),
        )
    }
}

@Composable
private fun QuickActionChip(
    icon: ImageVector,
    label: String,
    accent: Color,
    testTag: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Surface(
        onClick = onClick,
        shape = RoundedCornerShape(12.dp),
        color = accent.copy(alpha = 0.14f),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.45f)),
        modifier = modifier
            .heightIn(min = 48.dp)
            .testTag(testTag),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center,
        ) {
            Icon(
                imageVector = icon,
                contentDescription = label,
                tint = accent,
                modifier = Modifier.size(16.dp),
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = TextPrimary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun StatusPill(
    icon: ImageVector,
    text: String,
    accent: Color,
) {
    Surface(
        color = accent.copy(alpha = 0.14f),
        shape = RoundedCornerShape(10.dp),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.4f)),
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp),
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = accent,
                modifier = Modifier.size(16.dp),
            )
            Text(
                text = text,
                style = MaterialTheme.typography.labelMedium,
                color = TextPrimary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
private fun MapUpgradeCard(
    mapLv: Int,
    points: Int,
    inPlay: Boolean,
    onUpgrade: () -> Unit,
) {
    val cost = 35
    val isMaxed = mapLv >= 3
    val canUpgrade = inPlay && !isMaxed && points >= cost

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = NightSurfaceElevated,
        border = BorderStroke(
            width = 1.dp,
            color = when {
                isMaxed -> StealthGreen.copy(alpha = 0.55f)
                canUpgrade -> FlashBlue.copy(alpha = 0.45f)
                else -> NightOutline.copy(alpha = 0.7f)
            },
        ),
        modifier = Modifier
            .fillMaxWidth()
            .testTag("map_upgrade_card"),
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(FlashBlue.copy(alpha = 0.16f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        imageVector = Icons.Rounded.Map,
                        contentDescription = stringResource(R.string.map_upgrade_title),
                        tint = FlashBlue,
                        modifier = Modifier.size(22.dp),
                    )
                }

                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text(
                            text = stringResource(R.string.map_upgrade_title),
                            style = MaterialTheme.typography.titleSmall,
                            color = TextPrimary,
                        )
                        Text(
                            text = "${mapLv.toPersian()}/۳",
                            style = MaterialTheme.typography.labelSmall,
                            color = FlashBlue,
                        )
                    }
                    Text(
                        text = if (!inPlay && !isMaxed) {
                            stringResource(R.string.map_start_hint)
                        } else {
                            stringResource(R.string.map_upgrade_subtitle)
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = TextSecondary,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis,
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                for (i in 1..3) {
                    val activeColor by animateColorAsState(
                        targetValue = if (i <= mapLv) FlashBlue else NightSurfaceVariant,
                        animationSpec = tween(durationMillis = 260),
                        label = "map_pip_$i",
                    )
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .height(7.dp)
                            .clip(CircleShape)
                            .background(activeColor),
                    )
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
            ) {
                val preview = when (mapLv) {
                    1 -> "پایه: نقشه راهروها"
                    2 -> "پیشرفته: مکان دوربین و اشیا"
                    else -> "کامل: مکان دشمن و مسیر مخفی"
                }
                Text(
                    text = preview,
                    style = MaterialTheme.typography.labelMedium,
                    color = FlashBlue.copy(alpha = 0.92f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f),
                )

                Spacer(modifier = Modifier.width(8.dp))

                Button(
                    onClick = onUpgrade,
                    enabled = canUpgrade,
                    shape = RoundedCornerShape(12.dp),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isMaxed) NightSurfaceVariant else FlashBlue,
                        contentColor = NightBackground,
                        disabledContainerColor = NightSurfaceVariant,
                        disabledContentColor = if (isMaxed) StealthGreen else TextMuted,
                    ),
                    modifier = Modifier
                        .heightIn(min = 48.dp)
                        .testTag("upgrade_map_button"),
                ) {
                    Text(
                        text = if (isMaxed) {
                            stringResource(R.string.upgrade_maxed)
                        } else {
                            stringResource(R.string.upgrade_action, cost.toPersian())
                        },
                        style = MaterialTheme.typography.labelMedium,
                    )
                }
            }
        }
    }
}

private fun skillIcon(id: String): ImageVector = when (id) {
    "stamina" -> Icons.Rounded.Bolt
    "speed" -> Icons.AutoMirrored.Rounded.DirectionsRun
    "stealth" -> Icons.Rounded.VisibilityOff
    "flashlight" -> Icons.Rounded.FlashlightOn
    "vitality" -> Icons.Rounded.Favorite
    else -> Icons.Rounded.AutoAwesome
}
