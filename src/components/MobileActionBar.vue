<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { contact, telHref } from '@/data/site'

// Phone-first audience: once the hero is scrolled past, the two actions that matter
// stay within thumb reach.
const visible = ref(false)

const onScroll = () => {
  visible.value = window.scrollY > window.innerHeight * 0.7
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <div
    class="bar fixed inset-x-0 bottom-0 z-40 border-t-[2.5px] border-ink bg-white px-4 pt-3 lg:hidden"
    :class="{ 'is-visible': visible }"
    :inert="!visible"
  >
    <div class="mx-auto grid max-w-md grid-cols-2 gap-3">
      <a :href="telHref(contact.phones[0])" class="btn btn-light btn-sm">
        <AppIcon name="phone" :size="17" />
        اتصل بينا
      </a>
      <a href="#branches" class="btn btn-primary btn-sm">
        <AppIcon name="pin" :size="17" />
        أقرب فرع
      </a>
    </div>
  </div>
</template>

<style scoped>
.bar {
  padding-bottom: calc(0.75rem + env(safe-area-inset-bottom));
  transform: translateY(110%);
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.bar.is-visible {
  transform: translateY(0);
}
</style>
