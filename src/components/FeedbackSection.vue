<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { feedback, feedbackSource } from '@/data/feedback'
import { gsap, revealOnScroll, useMotion } from '@/composables/useMotion'

const root = ref(null)

const tones = {
  white: 'bg-white text-ink',
  sky: 'bg-sky text-ink',
  gold: 'bg-gold text-ink',
  ink: 'bg-ink text-white',
}

useMotion(root, ({ root }) => {
  revealOnScroll(root)

  // Messages arrive one by one, each popping out of its tail corner.
  gsap.from(root.querySelectorAll('[data-message]'), {
    scale: 0.7,
    autoAlpha: 0,
    y: 24,
    duration: 0.6,
    ease: 'back.out(1.7)',
    stagger: 0.14,
    scrollTrigger: { trigger: root.querySelector('[data-thread]'), start: 'top 78%', once: true },
  })
})
</script>

<template>
  <section id="feedback" ref="root" aria-labelledby="feedback-title" class="bg-white py-20 lg:py-28">
    <div class="shell">
      <SectionHeading
        id="feedback-title"
        en="Real feedback"
        :lines="['كلامهم،', 'زي ما اتكتب.']"
        lead="رسائل حقيقية من طلاب وأولياء أمور، منشورة على صفحة الأكاديمية على فيسبوك، بنفس كلامهم."
      />

      <ul data-thread class="mt-14 columns-1 gap-8 md:columns-2 lg:mt-16 xl:columns-3">
        <li
          v-for="(message, index) in feedback"
          :key="index"
          class="mb-10 break-inside-avoid"
          :class="index % 2 ? 'md:ps-6' : 'md:pe-6'"
        >
          <figure>
            <blockquote
              data-message
              :lang="message.lang"
              :dir="message.lang === 'en' ? 'ltr' : 'rtl'"
              class="bubble px-6 py-5 text-[1.05rem] leading-[1.9]"
              :class="[
                tones[message.tone],
                message.lang === 'en' ? 'origin-bottom-left' : 'origin-bottom-right',
              ]"
            >
              <p>{{ message.text }}</p>
            </blockquote>
            <figcaption
              class="mt-5 text-sm font-medium text-slate"
              :class="message.lang === 'en' ? 'text-end' : ''"
            >
              {{ message.from }}
            </figcaption>
          </figure>
        </li>
      </ul>

      <div data-reveal="up" class="mt-4">
        <a :href="feedbackSource" target="_blank" rel="noopener" class="btn btn-light">
          <AppIcon name="facebook" :size="18" />
          شوف باقي الآراء على فيسبوك
          <span class="sr-only">(يفتح في تبويب جديد)</span>
        </a>
      </div>
    </div>
  </section>
</template>
