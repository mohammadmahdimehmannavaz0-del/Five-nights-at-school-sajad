package com.example.player

import androidx.compose.ui.graphics.Color
import com.example.ui.theme.FlashBlue
import com.example.ui.theme.HairAuburnColor
import com.example.ui.theme.HairBrownColor
import com.example.ui.theme.HairDarkColor
import com.example.ui.theme.HairSilverColor
import com.example.ui.theme.LanternGold
import com.example.ui.theme.MysticPurple
import com.example.ui.theme.SkinClassicAccent
import com.example.ui.theme.SkinClassicPrimary
import com.example.ui.theme.SkinCrimsonAccent
import com.example.ui.theme.SkinCrimsonPrimary
import com.example.ui.theme.SkinNavyAccent
import com.example.ui.theme.SkinNavyPrimary
import com.example.ui.theme.SkinShadowAccent
import com.example.ui.theme.SkinShadowPrimary
import com.example.ui.theme.StealthGreen
import com.example.ui.theme.VitalityRose
import org.json.JSONObject

data class PlayerUpgradeState(
    val points: Int = 40,
    val xp: Int = 0,
    val level: Int = 1,
    val stamina: Int = 1,
    val speed: Int = 1,
    val stealth: Int = 1,
    val flashlight: Int = 1,
    val vitality: Int = 1,
    val perkSense: Boolean = false,
    val perkStrobe: Boolean = false,
    val skin: String = "classic",
    val hair: String = "dark",
    val maxHp: Int = 3,
    val hp: Int = 3,
    val inPlay: Boolean = false,
    val bat: Int = 100,
    val mapLv: Int = 1,
    val photos: Int = 0,
    val endingsFound: Int = 0,
    val ally: String = "",
    val trust: Int = 0,
    val fear: Int = 0,
    val clock: String = "۲۲:۰۰",
    val phase: String = "شامگاه",
    val acc: String = "none",
    val beam: String = "warm",
    val achCount: Int = 0,
    val achTotal: Int = 12,
    val decoys: Int = 0,
    val nightsCleared: Int = 0,
    val coins: Int = 0,
    val ngPlus: Int = 0,
    val fpsCap: Int = 60,
    val activeAlly: String = "",
) {
    fun skillLevel(id: String): Int = when (id) {
        "stamina" -> stamina
        "speed" -> speed
        "stealth" -> stealth
        "flashlight" -> flashlight
        "vitality" -> vitality
        else -> 1
    }

    fun hasPerk(id: String): Boolean = when (id) {
        "sense" -> perkSense
        "strobe" -> perkStrobe
        else -> false
    }

    companion object {
        fun fromJson(raw: String): PlayerUpgradeState? = runCatching {
            val o = JSONObject(raw)
            PlayerUpgradeState(
                points = o.optInt("points", 40),
                xp = o.optInt("xp", 0),
                level = o.optInt("level", 1),
                stamina = o.optInt("stamina", 1).coerceIn(1, 5),
                speed = o.optInt("speed", 1).coerceIn(1, 5),
                stealth = o.optInt("stealth", 1).coerceIn(1, 5),
                flashlight = o.optInt("flashlight", 1).coerceIn(1, 5),
                vitality = o.optInt("vitality", 1).coerceIn(1, 5),
                perkSense = o.optBoolean("perkSense", false),
                perkStrobe = o.optBoolean("perkStrobe", false),
                skin = o.optString("skin", "classic"),
                hair = o.optString("hair", "dark"),
                maxHp = o.optInt("maxHp", 3).coerceAtLeast(1),
                hp = o.optInt("hp", 3).coerceAtLeast(0),
                inPlay = o.optBoolean("inPlay", false),
                bat = o.optInt("bat", 100).coerceIn(0, 100),
                mapLv = o.optInt("mapLv", 1).coerceIn(1, 3),
                photos = o.optInt("photos", 0).coerceAtLeast(0),
                endingsFound = o.optInt("endingsFound", 0).coerceIn(0, 8),
                ally = o.optString("ally", ""),
                trust = o.optInt("trust", 0).coerceAtLeast(0),
                fear = o.optInt("fear", 0).coerceIn(0, 100),
                clock = o.optString("clock", "۲۲:۰۰"),
                phase = o.optString("phase", "شامگاه"),
                acc = o.optString("acc", "none"),
                beam = o.optString("beam", "warm"),
                achCount = o.optInt("achCount", 0).coerceAtLeast(0),
                achTotal = o.optInt("achTotal", 12).coerceAtLeast(1),
                decoys = o.optInt("decoys", 0).coerceAtLeast(0),
                nightsCleared = o.optInt("nightsCleared", 0).coerceAtLeast(0),
                coins = o.optInt("coins", 0).coerceAtLeast(0),
                ngPlus = o.optInt("ngPlus", 0).coerceAtLeast(0),
                fpsCap = o.optInt("fpsCap", 60),
                activeAlly = o.optString("activeAlly", ""),
            )
        }.getOrNull()
    }
}

fun skillUpgradeCost(level: Int): Int = if (level >= 5) 0 else 15 + (level - 1) * 15

fun String.toPersianDigits(): String {
    val map = charArrayOf('۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹')
    return buildString(length) {
        for (ch in this@toPersianDigits) {
            if (ch in '0'..'9') append(map[ch - '0']) else append(ch)
        }
    }
}

fun Int.toPersian(): String = toString().toPersianDigits()

data class SkillDef(
    val id: String,
    val title: String,
    val subtitle: String,
    val statPreview: (Int) -> String,
    val accent: Color,
)

data class PerkDef(
    val id: String,
    val title: String,
    val description: String,
    val cost: Int,
    val accent: Color,
)

data class SkinDef(
    val id: String,
    val name: String,
    val primary: Color,
    val accent: Color,
)

data class HairDef(
    val id: String,
    val name: String,
    val color: Color,
)

data class AccDef(
    val id: String,
    val name: String,
)

data class BeamDef(
    val id: String,
    val name: String,
    val color: Color,
)

object PlayerCatalog {
    val skills = listOf(
        SkillDef(
            id = "stamina",
            title = "استقامت و پرش",
            subtitle = "افزایش نفس، دویدن طولانی‌تر و آماده‌سازی سریع‌تر پرش فرار",
            statPreview = { lv -> "بازیافت نفس +${((lv - 1) * 32).toPersian()}٪" },
            accent = LanternGold,
        ),
        SkillDef(
            id = "speed",
            title = "سرعت حرکت",
            subtitle = "دویدن و پیاده‌روی سریع‌تر در راهروهای مدرسه و فرار از تعقیب",
            statPreview = { lv -> "سرعت +${((lv - 1) * 9).toPersian()}٪" },
            accent = FlashBlue,
        ),
        SkillDef(
            id = "stealth",
            title = "سکوت و مخفی‌کاری",
            subtitle = "کاهش صدای قدم‌ها و سخت‌تر شدن دیده شدن در حالت خمیده",
            statPreview = { lv -> "مخفی‌کاری +${((lv - 1) * 16).toPersian()}٪" },
            accent = StealthGreen,
        ),
        SkillDef(
            id = "flashlight",
            title = "چراغ‌قوه قوی",
            subtitle = "پرتو نورانی‌تر، برد بیشتر و جلب توجه کمتر دشمن‌ها",
            statPreview = { lv -> "برد نور ${(15 + (lv - 1) * 3).toPersian()} متر" },
            accent = LanternGold,
        ),
        SkillDef(
            id = "vitality",
            title = "جان و سپر نجات",
            subtitle = "در سطوح ۳ و ۵ جان اضافه می‌دهد و زمان مصونیت پس از ضربه را بیشتر می‌کند",
            statPreview = { lv ->
                when {
                    lv >= 5 -> "۲+ جان اضافه و سپر ۵ ثانیه‌ای"
                    lv >= 3 -> "۱+ جان اضافه و سپر ۵ ثانیه‌ای"
                    lv >= 2 -> "سپر نجات ۵ ثانیه‌ای"
                    else -> "جان پایه و سپر ۲ ثانیه‌ای"
                }
            },
            accent = VitalityRose,
        ),
    )

    val perks = listOf(
        PerkDef(
            id = "sense",
            title = "حس ششم پیشرفته",
            description = "زمان کوتاه‌تر شارژ، برد بیشتر رادار و نمایش دقیق‌تر موقعیت تهدیدها",
            cost = 40,
            accent = MysticPurple,
        ),
        PerkDef(
            id = "strobe",
            title = "فلش شوک",
            description = "تاباندن نور کورکننده برای گیج کردن موقت مدیر و معاون در لحظات بحرانی",
            cost = 50,
            accent = FlashBlue,
        ),
    )

    val skins = listOf(
        SkinDef("classic", "کلاسیک", SkinClassicPrimary, SkinClassicAccent),
        SkinDef("navy", "سرمه‌ای شب", SkinNavyPrimary, SkinNavyAccent),
        SkinDef("crimson", "زرشکی سریع", SkinCrimsonPrimary, SkinCrimsonAccent),
        SkinDef("shadow", "استتار سایه", SkinShadowPrimary, SkinShadowAccent),
    )

    val hairs = listOf(
        HairDef("dark", "مشکی", HairDarkColor),
        HairDef("brown", "قهوه‌ای", HairBrownColor),
        HairDef("auburn", "مسی", HairAuburnColor),
        HairDef("silver", "نقره‌ای", HairSilverColor),
    )

    val accs = listOf(
        AccDef("none", "هیچ‌کدام"),
        AccDef("glasses", "عینک شب"),
        AccDef("cap", "کلاه لبه‌دار"),
        AccDef("pack", "کوله تاکتیکی"),
    )

    val beams = listOf(
        BeamDef("warm", "گرم", Color(0xFFFFF4D8)),
        BeamDef("ice", "یخی", Color(0xFFBAE6FD)),
        BeamDef("nv", "دید در شب", Color(0xFF86EFAC)),
        BeamDef("amber", "مه‌شکن", Color(0xFFFCD34D)),
    )
}
