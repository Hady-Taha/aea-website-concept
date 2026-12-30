<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { photos } from '@/data/gallery'
import { revealOnScroll, useMotion } from '@/composables/useMotion'

const root = ref(null)

// The four excuses the academy says it removes, in its own words.
const reasons = [
  {
    icon: 'clock',
    tile: 'bg-gold',
    title: 'مواعيد مرنة',
    text: 'تتشكل حوالين يومك، مش العكس.',
  },
  {
    icon: 'pin',
    tile: 'bg-blush',
    title: '31 فرع في مصر',
    text: 'فالخطوة الأولى دايمًا قريبة.',
  },
  {
    icon: 'globe',
    tile: 'bg-sky',
    title: 'Instructors أجانب',
    text: 'بيشرحوا بأكتر من طريقة، لحد ما الفكرة توصل.',
  },
  {
    icon: 'steps',
    tile: 'bg-white',
    title: 'منهج بيتدرج معاك',
    text: 'ويركز على الكلام الحقيقي والثقة، مش حفظ القواعد.',
  },
]

// The four promises printed on the academy's Facebook cover, kept in their wording.
const promises = [
  'CELTA Certified Trainers',
  'Native Instructors',
  'International Certification',
  'Career Support',
]

useMotion(root, ({ root }) => revealOnScroll(root))
</script>

<template>
  <section ref="root" aria-labelledby="why-title" class="on-dark relative overflow-hidden bg-ink py-20 text-white lg:py-28">
    <div class="stripes absolute inset-x-0 top-0 h-2" aria-hidden="true"></div>

    <div class="shell grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
      <div>
        <SectionHeading
          id="why-title"
          dark
          en="Why AEA"
          :lines="['شلنا من طريقك', 'كل عذر ممكن.']"
          lead="إنجليزيك مش محتاج وقت فاضي، محتاج قرار. طالب كنت أو خريج، اللغة هي الجسر بين اللي إنت عليه واللي عايز توصله."
        />

        <ul data-reveal-group class="mt-10 divide-y-2 divide-white/12 border-y-2 border-white/12">
          <li
            v-for="reason in reasons"
            :key="reason.title"
            data-reveal-item
            class="flex items-center gap-5 py-5"
          >
            <span class="icon-tile size-13 border-ink text-ink" :class="reason.tile">
              <AppIcon :name="reason.icon" :size="24" />
            </span>
            <span>
              <strong class="block font-display text-xl leading-snug font-bold">{{ reason.title }}</strong>
              <span class="mt-0.5 block leading-[1.75] text-white/75">{{ reason.text }}</span>
            </span>
          </li>
        </ul>
      </div>

      <div>
        <figure data-reveal="image" class="photo-frame aspect-[4/3] -rotate-1 border-white shadow-hard-flag">
          <img
            :src="photos.kidsWithInstructor.src"
            :srcset="`${photos.kidsWithInstructor.small} 640w, ${photos.kidsWithInstructor.src} 1280w`"
            sizes="(min-width: 1024px) 38vw, 92vw"
            :alt="photos.kidsWithInstructor.alt"
            width="1280"
            height="960"
            loading="lazy"
            decoding="async"
          />
        </figure>

        <ul data-reveal-group class="mt-10 flex flex-wrap gap-3">
          <li
            v-for="promise in promises"
            :key="promise"
            data-reveal-item
            lang="en"
            dir="ltr"
            class="inline-flex items-center gap-2 rounded-full border-2 border-white/30 px-4 py-2 font-display text-sm font-semibold"
          >
            <AppIcon name="star" :size="14" class="text-gold" />
            {{ promise }}
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>
