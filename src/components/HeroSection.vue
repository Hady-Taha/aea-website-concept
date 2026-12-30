<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { photos } from '@/data/gallery'
import { gsap, useMotion } from '@/composables/useMotion'

const root = ref(null)

const stats = [
  { value: 31, label: 'فرع' },
  { value: 24, label: 'محافظة' },
  { text: '1.1M', label: 'متابع على فيسبوك' },
]

useMotion(root, ({ root }) => {
  const q = gsap.utils.selector(root)

  // The one orchestrated moment of the page: the headline lands, "memorising grammar"
  // gets struck out, the photo drops in and the conversation starts.
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' }, delay: 0.25 })

  tl.from(q('[data-hero-tag]'), { scale: 0.5, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' })
    .from(q('h1 .line > span'), { yPercent: 150, duration: 1, stagger: 0.14 }, '-=0.25')
    .from(
      q('[data-strike]'),
      { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.45, ease: 'power2.inOut' },
      '-=0.35',
    )
    .from(q('[data-hero-fade]'), { y: 22, autoAlpha: 0, duration: 0.7, stagger: 0.09 }, '-=0.3')
    .from(
      q('[data-hero-photo]'),
      { y: 70, rotation: 7, scale: 0.92, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.3)' },
      0.35,
    )
    .from(
      q('[data-hero-photo-small]'),
      { y: 60, rotation: -9, scale: 0.85, autoAlpha: 0, duration: 0.9, ease: 'back.out(1.5)' },
      0.75,
    )
    .from(
      q('[data-hero-bubble]'),
      { scale: 0, autoAlpha: 0, duration: 0.55, ease: 'back.out(2.2)', stagger: 0.42 },
      1.15,
    )

  q('[data-count]').forEach((el) => {
    const counter = { value: 0 }
    const end = Number(el.dataset.count)
    tl.to(
      counter,
      {
        value: end,
        duration: 1.4,
        ease: 'power2.out',
        onUpdate: () => (el.textContent = Math.round(counter.value)),
      },
      0.9,
    )
  })

  // Photos and bubbles drift at different speeds as the hero scrolls away.
  q('[data-parallax]').forEach((el) => {
    gsap.to(el, {
      y: Number(el.dataset.parallax),
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.6 },
    })
  })
})
</script>

<template>
  <section id="top" ref="root" class="relative overflow-hidden pt-32 pb-20 sm:pt-36 lg:pt-44 lg:pb-28">
    <div
      class="dots pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_25%_40%,black,transparent)]"
      aria-hidden="true"
    ></div>

    <div class="shell relative grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
      <div>
        <p
          data-hero-tag
          lang="en"
          dir="ltr"
          class="bubble mb-8 inline-block origin-bottom-left -rotate-2 bg-gold px-4 py-1.5 font-display text-sm font-bold"
        >
          Excellence in English Education
        </p>

        <!-- Sized so «كفاية حفظ قواعد.» (about 9.25em wide) always fits on one line. -->
        <h1
          class="text-[clamp(2rem,9.2vw,4.3rem)] leading-[1.28] font-black text-ink lg:text-[clamp(3rem,5.4vw,4.3rem)]"
        >
          <span class="line">
            <!-- prettier-ignore -->
            <span>كفاية <span class="relative inline-block">حفظ قواعد<svg
              data-strike
              class="pointer-events-none absolute inset-x-[-4%] top-[50%] h-[0.3em] w-[108%]"
              viewBox="0 0 240 20"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            ><path
              d="M236 11C190 3 150 16 108 8S40 5 4 12"
              stroke="var(--color-flag)"
              stroke-width="7"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            /></svg></span>.</span>
          </span>
          <span class="line"><span>ابدأ اتكلّم.</span></span>
        </h1>

        <p data-hero-fade class="mt-7 max-w-xl text-lg leading-[1.95] text-slate sm:text-xl sm:leading-[1.9]">
          سنين بتذاكر إنجليزي ولسه بتتهز لما حد يكلمك بيه؟ في الأكاديمية الأمريكية المصرية اللغة
          بتتعلم بالاستخدام: ممارسة فعلية وتصحيح فوري مع
          <span lang="en">Instructors</span> أجانب، للأطفال والكبار.
        </p>

        <div data-hero-fade class="mt-9 flex flex-col gap-4 sm:flex-row">
          <a href="#branches" class="btn btn-primary sm:px-7">
            <AppIcon name="pin" />
            اعرف أقرب فرع ليك
          </a>
          <a href="#enroll" class="btn btn-light sm:px-7">احجز مكانك</a>
        </div>

        <dl data-hero-fade class="mt-12 flex flex-wrap gap-x-10 gap-y-5">
          <div v-for="stat in stats" :key="stat.label" class="flex flex-col-reverse">
            <dt class="text-[0.95rem] font-medium text-slate">{{ stat.label }}</dt>
            <dd class="font-display text-4xl leading-tight font-black text-ink">
              <span v-if="stat.value" :data-count="stat.value">{{ stat.value }}</span>
              <bdi v-else dir="ltr">{{ stat.text }}</bdi>
            </dd>
          </div>
        </dl>
      </div>

      <!-- Real photos from the academy, with the conversation it promises. -->
      <div class="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
        <div data-parallax="-30">
          <figure data-hero-photo class="photo-frame aspect-[4/3] -rotate-2">
            <img
              :src="photos.groupCertificates.src"
              :srcset="`${photos.groupCertificates.small} 640w, ${photos.groupCertificates.src} 1280w`"
              sizes="(min-width: 1024px) 44vw, 92vw"
              :alt="photos.groupCertificates.alt"
              width="1280"
              height="960"
              fetchpriority="high"
              decoding="async"
            />
          </figure>
        </div>

        <div class="absolute -bottom-12 -left-2 w-[46%] sm:-bottom-14 sm:-left-8" data-parallax="-80">
          <figure data-hero-photo-small class="photo-frame aspect-[16/11] rotate-3 rounded-3xl">
            <img
              :src="photos.classroom.small"
              :alt="photos.classroom.alt"
              width="640"
              height="360"
              decoding="async"
            />
          </figure>
        </div>

        <div aria-hidden="true" lang="en" dir="ltr">
          <div class="absolute -top-7 right-2 sm:-top-8 sm:-right-5" data-parallax="-120">
            <p
              data-hero-bubble
              class="bubble origin-bottom-left rotate-2 px-5 py-2.5 font-display text-lg font-bold sm:text-xl"
            >
              How are you?
            </p>
          </div>
          <div class="absolute right-0 -bottom-6 sm:-right-8 sm:bottom-10" data-parallax="-160">
            <p
              data-hero-bubble
              class="bubble bubble-tail-end origin-bottom-right -rotate-2 bg-flag px-5 py-2.5 font-display text-lg font-bold text-white sm:text-xl"
            >
              Great! Let’s talk.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
