<script setup>
import { reactive, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import SectionHeading from './SectionHeading.vue'
import { regions } from '@/data/branches'
import { contact, telHref } from '@/data/site'
import { revealOnScroll, useMotion } from '@/composables/useMotion'

const root = ref(null)

const form = reactive({ name: '', phone: '', branch: '', learner: 'me' })
const errors = reactive({ name: '', phone: '', branch: '' })
const sent = ref(false)

const learners = [
  { value: 'me', label: 'ليّا' },
  { value: 'child', label: 'لابني أو بنتي' },
]

// What happens after the form is sent, as the academy describes it.
const steps = ['ابعت بياناتك ومحافظتك.', 'بنرشّح لك أقرب فرع ليك.', 'بنقولك المواعيد المتاحة لكل سيشن.']

const toLatinDigits = (value) => value.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

function cleanPhone() {
  return toLatinDigits(form.phone).replace(/[\s-]/g, '').replace(/^\+?2(?=01)/, '')
}

function validate() {
  errors.name = form.name.trim().length < 2 ? 'اكتب اسمك عشان نعرف نكلمك.' : ''
  errors.phone = /^01[0125]\d{8}$/.test(cleanPhone())
    ? ''
    : 'اكتب رقم موبايل مصري من 11 رقم، زي 01012345678.'
  errors.branch = form.branch ? '' : 'اختار أقرب فرع ليك.'
  return !errors.name && !errors.phone && !errors.branch
}

// There is no backend: the form hands the visitor's details to WhatsApp as a ready message.
function send() {
  sent.value = false
  if (!validate()) {
    const firstInvalid = ['name', 'phone', 'branch'].find((key) => errors[key])
    document.getElementById(`enroll-${firstInvalid}`)?.focus()
    return
  }

  const learner = learners.find((option) => option.value === form.learner).label
  const message = [
    'أهلاً، عايز أحجز في الأكاديمية الأمريكية المصرية.',
    `الاسم: ${form.name.trim()}`,
    `الموبايل: ${cleanPhone()}`,
    `أقرب فرع: ${form.branch}`,
    `الكورس: ${learner}`,
  ].join('\n')

  window.open(
    `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message)}`,
    '_blank',
    'noopener',
  )
  sent.value = true
}

useMotion(root, ({ root }) => revealOnScroll(root))
</script>

<template>
  <section id="enroll" ref="root" aria-labelledby="enroll-title" class="on-dark bg-flag py-20 text-white lg:py-28">
    <div class="shell grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
      <div>
        <SectionHeading
          id="enroll-title"
          dark
          en="Book your seat"
          :lines="['القرار قرارك.']"
          lead="بدل ما تفضل تذاكر وتستنى، ابدأ اتكلم من النهارده. ابعتلنا بياناتك وهنكلمك."
        />

        <ol data-reveal-group class="mt-10 space-y-4">
          <li v-for="(step, index) in steps" :key="step" data-reveal-item class="flex items-center gap-4">
            <span
              class="grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-white font-display text-lg font-black text-ink"
              aria-hidden="true"
            >
              {{ index + 1 }}
            </span>
            <span class="text-lg leading-[1.7] font-medium">{{ step }}</span>
          </li>
        </ol>

        <div data-reveal="up" class="mt-12 border-t-2 border-white/25 pt-8">
          <h3 class="text-xl font-bold">أو كلّمنا على طول</h3>
          <ul class="mt-5 flex flex-wrap gap-3">
            <li v-for="phone in contact.phones" :key="phone">
              <a :href="telHref(phone)" class="btn btn-light btn-sm">
                <AppIcon name="phone" :size="16" />
                <bdi dir="ltr">{{ phone }}</bdi>
              </a>
            </li>
            <li>
              <a :href="contact.messenger" target="_blank" rel="noopener" class="btn btn-light btn-sm">
                <AppIcon name="messenger" :size="17" />
                رسايل الصفحة
                <span class="sr-only">(يفتح في تبويب جديد)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <form data-reveal="up" novalidate class="sticker p-6 text-ink sm:p-9" @submit.prevent="send">
        <h3 class="text-2xl font-extrabold">احجز مكانك</h3>
        <p class="mt-1.5 leading-[1.8] text-slate">كل الخانات مطلوبة.</p>

        <div class="mt-7 space-y-6">
          <div>
            <label for="enroll-name" class="mb-2 block font-display font-semibold">الاسم</label>
            <input
              id="enroll-name"
              v-model="form.name"
              type="text"
              autocomplete="name"
              class="field"
              :aria-invalid="errors.name ? 'true' : 'false'"
              :aria-describedby="errors.name ? 'enroll-name-error' : undefined"
            />
            <p v-if="errors.name" id="enroll-name-error" class="mt-2 text-sm font-semibold text-flag">
              {{ errors.name }}
            </p>
          </div>

          <div>
            <label for="enroll-phone" class="mb-2 block font-display font-semibold">رقم الموبايل</label>
            <input
              id="enroll-phone"
              v-model="form.phone"
              type="tel"
              inputmode="tel"
              autocomplete="tel"
              dir="ltr"
              placeholder="01012345678"
              class="field text-end"
              :aria-invalid="errors.phone ? 'true' : 'false'"
              :aria-describedby="errors.phone ? 'enroll-phone-error' : undefined"
            />
            <p v-if="errors.phone" id="enroll-phone-error" class="mt-2 text-sm font-semibold text-flag">
              {{ errors.phone }}
            </p>
          </div>

          <div>
            <label for="enroll-branch" class="mb-2 block font-display font-semibold">أقرب فرع ليك</label>
            <select
              id="enroll-branch"
              v-model="form.branch"
              class="field"
              :aria-invalid="errors.branch ? 'true' : 'false'"
              :aria-describedby="errors.branch ? 'enroll-branch-error' : undefined"
            >
              <option value="" disabled>اختار الفرع</option>
              <optgroup v-for="region in regions" :key="region.id" :label="region.name">
                <option v-for="branch in region.branches" :key="branch.name" :value="branch.name">
                  {{ branch.name }}
                </option>
              </optgroup>
            </select>
            <p v-if="errors.branch" id="enroll-branch-error" class="mt-2 text-sm font-semibold text-flag">
              {{ errors.branch }}
            </p>
          </div>

          <fieldset>
            <legend class="mb-2 font-display font-semibold">الكورس لمين؟</legend>
            <div class="grid grid-cols-2 gap-3">
              <label
                v-for="option in learners"
                :key="option.value"
                class="learner flex min-h-[3.25rem] cursor-pointer items-center justify-center rounded-xl border-[2.5px] border-ink px-3 text-center font-display font-semibold"
              >
                <input v-model="form.learner" type="radio" name="learner" :value="option.value" class="sr-only" />
                {{ option.label }}
              </label>
            </div>
          </fieldset>
        </div>

        <button type="submit" class="btn btn-primary mt-8 w-full text-lg">
          <AppIcon name="message" />
          ابعت الطلب على واتساب
        </button>

        <p class="mt-4 text-sm leading-[1.8] text-slate" role="status" aria-live="polite">
          <template v-if="sent">
            فتحنا واتساب برسالة جاهزة فيها بياناتك. دوس «إرسال» هناك عشان توصلنا.
          </template>
          <template v-else>هيتفتح واتساب برسالة جاهزة فيها بياناتك، وإنت اللي بتبعتها.</template>
        </p>
      </form>
    </div>
  </section>
</template>

<style scoped>
.learner {
  background: #fff;
  transition: background-color 0.16s ease;
}

.learner:has(input:checked) {
  background: var(--color-ink);
  color: #fff;
}

.learner:has(input:focus-visible) {
  outline: 3px solid var(--color-flag);
  outline-offset: 3px;
}
</style>
