<script setup>
import AppIcon from './AppIcon.vue'
import logo from '@/assets/images/brand/logo-light.png'
import { contact, nav, socials, telHref } from '@/data/site'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="on-dark bg-ink pt-16 pb-28 text-white lg:pb-10">
    <div class="shell">
      <div class="grid gap-12 lg:grid-cols-[1.3fr_0.7fr_1fr]">
        <div>
          <a href="#top" class="inline-block rounded-2xl bg-white p-2.5" aria-label="الأكاديمية الأمريكية المصرية، أعلى الصفحة">
            <img :src="logo" alt="American Egyptian Academy" width="324" height="170" class="h-16 w-auto" loading="lazy" />
          </a>
          <p lang="en" dir="ltr" class="mt-6 text-end font-display text-xl font-bold">Excellence in English Education</p>
          <p class="mt-2 max-w-sm leading-[1.85] text-white/75">
            الأكاديمية الأمريكية المصرية: 31 فرع في 24 محافظة، وهدف واحد، إنك تتكلم إنجليزي بثقة.
          </p>
        </div>

        <nav aria-label="روابط الصفحة">
          <h2 class="font-display text-base font-bold text-white/60">في الصفحة</h2>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in nav" :key="item.href">
              <a :href="item.href" class="font-display font-semibold hover:text-gold">{{ item.label }}</a>
            </li>
            <li><a href="#enroll" class="font-display font-semibold hover:text-gold">احجز مكانك</a></li>
          </ul>
        </nav>

        <div>
          <h2 class="font-display text-base font-bold text-white/60">تواصل معانا</h2>
          <ul class="mt-4 space-y-3">
            <li v-for="phone in contact.phones" :key="phone">
              <a :href="telHref(phone)" class="inline-flex items-center gap-3 font-semibold hover:text-gold">
                <AppIcon name="phone" :size="18" class="text-gold" />
                <bdi dir="ltr">{{ phone }}</bdi>
              </a>
            </li>
            <li>
              <a :href="`mailto:${contact.email}`" class="inline-flex items-center gap-3 font-semibold hover:text-gold">
                <AppIcon name="mail" :size="18" class="text-gold" />
                <bdi dir="ltr">{{ contact.email }}</bdi>
              </a>
            </li>
            <li class="flex items-start gap-3 leading-[1.8] text-white/80">
              <AppIcon name="pin" :size="18" class="mt-1.5 text-gold" />
              {{ contact.address }}
            </li>
          </ul>

          <ul class="mt-7 flex gap-3">
            <li v-for="social in socials" :key="social.icon">
              <a
                :href="social.url"
                target="_blank"
                rel="noopener"
                class="grid size-12 place-items-center rounded-2xl border-2 border-white/30 transition-colors hover:border-gold hover:bg-gold hover:text-ink"
                :aria-label="`${social.name} (يفتح في تبويب جديد)`"
              >
                <AppIcon :name="social.icon" :size="20" />
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="mt-14 flex flex-col gap-2 border-t-2 border-white/12 pt-7 text-sm text-white/65 sm:flex-row sm:items-center sm:justify-between">
        <p>© {{ year }} الأكاديمية الأمريكية المصرية.</p>
        <p>نموذج تصميم مقترح للعرض على إدارة الأكاديمية، وليس الموقع الرسمي.</p>
      </div>
    </div>
  </footer>
</template>
