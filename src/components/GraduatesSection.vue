<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { graduationStrip } from '@/data/gallery'
import { gsap, MOTION_OK, revealOnScroll } from '@/composables/useMotion'

const root = ref(null)
const viewport = ref(null)
const track = ref(null)
const pinned = ref(false)

let mm

onMounted(() => {
  mm = gsap.matchMedia(root.value)

  mm.add(MOTION_OK, () => revealOnScroll(root.value))

  // On large screens the section is pinned and scrolling moves through the strip
  // sideways. Everywhere else it stays a normal swipeable strip.
  mm.add(`(min-width: 1024px) and (min-height: 600px) and ${MOTION_OK}`, () => {
    const distance = () => Math.max(0, track.value.scrollWidth - viewport.value.clientWidth)

    viewport.value.scrollLeft = 0
    viewport.value.classList.add('is-pinned')
    pinned.value = true

    gsap.to(track.value, {
      // The page reads right-to-left: the strip starts at its right end and travels right.
      x: () => distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: root.value,
        start: 'top top',
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    })

    return () => {
      viewport.value?.classList.remove('is-pinned')
      pinned.value = false
    }
  })
})

onBeforeUnmount(() => mm?.revert())
</script>

<template>
  <section
    id="graduates"
    ref="root"
    aria-labelledby="graduates-title"
    class="flex flex-col overflow-hidden pt-20 pb-16 lg:h-screen lg:max-h-[58rem] lg:min-h-[37rem] lg:pt-30 lg:pb-8"
  >
    <div class="shell flex flex-col gap-x-12 gap-y-5 lg:flex-row lg:items-end lg:justify-between">
      <SectionHeading
        id="graduates-title"
        en="Graduation day"
        compact
        :lines="['من أول كلمة… لحد يوم التخرج.']"
      />
      <p data-reveal="up" class="max-w-sm text-lg leading-[1.85] text-slate lg:pb-2">
        صور حقيقية من حفلات التخرج في فروعنا. المستوى بيخلص بشهادة باسمك، وصورة تفضل فاكرها.
      </p>
    </div>

    <div
      ref="viewport"
      class="strip mt-8 overflow-x-auto pt-6 pb-10 lg:mt-6 lg:min-h-0 lg:flex-1"
      :tabindex="pinned ? undefined : 0"
      role="region"
      aria-label="صور من حفلات التخرج"
    >
      <ul
        ref="track"
        class="flex w-max items-center gap-6 px-5 sm:gap-8 sm:px-8 lg:h-full lg:px-[max(2rem,calc((100vw-74rem)/2))]"
      >
        <li
          v-for="(item, index) in graduationStrip"
          :key="index"
          class="strip-item shrink-0 lg:h-full"
          :class="{ 'cert-slot h-[19rem] w-[17.5rem] sm:h-[24rem] sm:w-[21rem]': !item.photo }"
        >
          <figure v-if="item.photo" class="relative lg:h-full">
            <div
              class="photo-frame h-[19rem] sm:h-[24rem] lg:h-full"
              :style="{ aspectRatio: `${item.photo.width} / ${item.photo.height}` }"
            >
              <img
                :src="item.photo.src"
                :srcset="`${item.photo.small} 640w, ${item.photo.src} ${item.photo.width}w`"
                sizes="(min-width: 1024px) 40vw, 80vw"
                :alt="item.photo.alt"
                :width="item.photo.width"
                :height="item.photo.height"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption class="chip absolute -bottom-4 start-5 shadow-hard-sm">{{ item.caption }}</figcaption>
          </figure>

          <!-- What a real AEA certificate states, read off the certificates in the group photo.
               The card is as tall as the photos beside it, so its layout follows its own height:
               stacked when there is room, compact (icon beside the title) when there is not. -->
          <article v-else class="cert sticker bg-gold">
            <span class="cert-icon icon-tile bg-white">
              <AppIcon name="award" :size="24" />
            </span>
            <h3 lang="en" dir="ltr" class="cert-title text-end leading-tight font-black">Certificate of Achievement</h3>
            <p class="cert-text">شهادة باسمك، مكتوب فيها المستوى اللي خلصته، عدد ساعات التدريب، وتقديرك.</p>
            <p class="cert-example flex flex-wrap items-center font-semibold">
              مثال من شهادة حقيقية:
              <span class="chip"><bdi lang="en">Stage 4 (B2)</bdi></span>
              <span class="chip">54 ساعة</span>
            </p>
          </article>
        </li>
      </ul>
    </div>

    <p class="shell text-sm text-slate lg:hidden">اسحب الصور يمين وشمال عشان تشوف الباقي.</p>
  </section>
</template>

<style scoped>
.strip {
  scroll-snap-type: x proximity;
  scrollbar-width: none;
}

.strip::-webkit-scrollbar {
  display: none;
}

.strip-item {
  scroll-snap-align: center;
}

/* Photos sit slightly crooked, like prints laid on a table. */
.strip-item:nth-child(odd) {
  rotate: -1.3deg;
}

.strip-item:nth-child(even) {
  rotate: 1.3deg;
}

/* The keyboard focus ring sits inside the strip, which runs edge to edge. */
.strip:focus-visible {
  outline-offset: -4px;
  border-radius: 1.25rem;
}

/* --- Certificate card ----------------------------------------------------------- */
.cert-slot {
  container: cert / size;
}

.cert {
  display: grid;
  height: 100%;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: 1fr auto auto auto;
  padding: 1.75rem;
}

.cert-icon {
  width: 3.25rem;
  height: 3.25rem;
  align-self: start;
  justify-self: start;
}

.cert-title {
  font-size: 1.5rem;
}

.cert-text {
  margin-top: 0.625rem;
  font-size: 0.98rem;
  line-height: 1.75;
}

.cert-example {
  margin-top: 0.75rem;
  gap: 0.5rem;
  font-size: 0.875rem;
}

/* Not much height (phones, short laptop screens): the icon moves beside the title. */
@container cert (max-height: 21.5rem) {
  .cert {
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: auto auto 1fr;
    column-gap: 0.75rem;
    padding: 1.125rem 1.25rem;
  }

  .cert-icon {
    width: 2.75rem;
    height: 2.75rem;
    align-self: center;
  }

  .cert-title {
    align-self: center;
    font-size: 1.2rem;
  }

  .cert-text {
    grid-column: 1 / -1;
    font-size: 0.9rem;
    line-height: 1.6;
  }

  .cert-example {
    grid-column: 1 / -1;
    align-self: end;
    margin-top: 0.5rem;
    gap: 0.375rem;
    font-size: 0.8125rem;
  }

  .cert-example .chip {
    padding: 0.25rem 0.7rem;
    font-size: 0.8125rem;
  }
}

/* While pinned, GSAP moves the track; native sideways scrolling is switched off. */
.strip.is-pinned {
  overflow: visible;
  scroll-snap-type: none;
}
</style>
