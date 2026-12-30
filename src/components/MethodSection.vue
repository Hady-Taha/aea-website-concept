<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { photos } from '@/data/gallery'
import { revealOnScroll, useMotion } from '@/composables/useMotion'

const root = ref(null)

// Why learners freeze, in the academy's own words.
const blockers = [
  'بتترجم كل كلمة لوحدها في دماغك.',
  'عارف الكلمات، بس مش عارف تجمعها في جملة.',
  'مفيش تدريب كفاية على استخدامها في كلام حقيقي.',
]

// What happens in a session instead.
const practices = [
  { title: 'ممارسة فعلية بدل الحفظ', text: 'بتستخدم اللغة في السيشن نفسها، مش بتحفظها للامتحان.' },
  { title: 'تصحيح فوري للأخطاء', text: 'لأن الغلط جزء أساسي من اكتساب اللغة.' },
  { title: 'مواقف من حياتك اليومية', text: 'اللي بتتعلمه النهارده بتقوله بكرة.' },
  { title: 'تعلّم ممتع من غير ملل', text: 'لأن الدافعية بتزود الاستيعاب.' },
]

useMotion(root, ({ root }) => revealOnScroll(root))
</script>

<template>
  <section id="method" ref="root" aria-labelledby="method-title" class="bg-white py-20 lg:py-28">
    <div class="shell">
      <div class="grid items-end gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <SectionHeading
          id="method-title"
          en="How we teach"
          :lines="['المشكلة مش فيك.', 'المشكلة في الطريقة.']"
          lead="الدراسات في تعليم اللغات بتأكد إن الحفظ لوحده مش كفاية. اللغة بتتعلم بالاستخدام في مواقف حقيقية، وده اللي المتخصصين بيسموه المنهج التواصلي."
        />

        <figure class="relative">
          <div data-reveal="image" class="photo-frame aspect-[16/10] rotate-1">
            <img
              :src="photos.classroom.src"
              :srcset="`${photos.classroom.small} 640w, ${photos.classroom.src} 1280w`"
              sizes="(min-width: 1024px) 40vw, 92vw"
              :alt="photos.classroom.alt"
              width="1280"
              height="720"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption
            data-reveal="pop"
            class="bubble bubble-tail-end absolute -top-5 right-4 origin-bottom-right bg-sky px-4 py-2 text-sm font-semibold sm:right-8"
          >
            سيشن حقيقية من جوه الأكاديمية
          </figcaption>
        </figure>
      </div>

      <!-- Thoughts that stay in your head (dashed) vs. what gets said out loud (solid). -->
      <div class="mt-16 grid gap-8 lg:mt-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
        <div data-reveal-group>
          <h3 class="mb-5 text-xl font-bold text-slate">ليه بتقف وإنت بتتكلم؟</h3>
          <ul class="space-y-4">
            <li
              v-for="blocker in blockers"
              :key="blocker"
              data-reveal-item
              class="thought px-5 py-4 text-[1.05rem] leading-[1.8] text-slate"
            >
              {{ blocker }}
            </li>
          </ul>
        </div>

        <div data-reveal-group class="sticker bg-sky p-6 sm:p-8">
          <h3 class="mb-6 text-xl font-bold">اللي بيحصل في السيشن عندنا</h3>
          <ul class="grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <li v-for="practice in practices" :key="practice.title" data-reveal-item class="flex gap-3.5">
              <span class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-flag text-white">
                <AppIcon name="check" :size="17" />
              </span>
              <span>
                <strong class="block font-display text-[1.05rem] leading-snug font-bold">{{ practice.title }}</strong>
                <span class="mt-1 block text-[0.95rem] leading-[1.75] text-slate">{{ practice.text }}</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>
