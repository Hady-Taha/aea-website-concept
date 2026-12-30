// Real photos from the academy's Facebook page: an adults' graduation ceremony
// (posted August 2026) and a kids' graduation (posted June 2026).
import grad01 from '@/assets/images/graduation/grad-01.webp'
import grad01Sm from '@/assets/images/graduation/grad-01-sm.webp'
import grad02 from '@/assets/images/graduation/grad-02.webp'
import grad02Sm from '@/assets/images/graduation/grad-02-sm.webp'
import grad04 from '@/assets/images/graduation/grad-04.webp'
import grad04Sm from '@/assets/images/graduation/grad-04-sm.webp'
import grad05 from '@/assets/images/graduation/grad-05.webp'
import grad05Sm from '@/assets/images/graduation/grad-05-sm.webp'
import grad06 from '@/assets/images/graduation/grad-06.webp'
import grad06Sm from '@/assets/images/graduation/grad-06-sm.webp'
import kids01 from '@/assets/images/classroom/kids-01.webp'
import kids01Sm from '@/assets/images/classroom/kids-01-sm.webp'
import kids02 from '@/assets/images/classroom/kids-02.webp'
import kids02Sm from '@/assets/images/classroom/kids-02-sm.webp'
import kids04 from '@/assets/images/classroom/kids-04.webp'
import kids04Sm from '@/assets/images/classroom/kids-04-sm.webp'
import kids05 from '@/assets/images/classroom/kids-05.webp'
import kids05Sm from '@/assets/images/classroom/kids-05-sm.webp'

const photo = (src, small, width, height, alt) => ({ src, small, width, height, alt })

export const photos = {
  groupCertificates: photo(
    grad02,
    grad02Sm,
    1280,
    960,
    'خريجون وخريجات بزي التخرج يرفعون شهادات الأكاديمية الأمريكية المصرية',
  ),
  graduateWithTrainer: photo(
    grad01,
    grad01Sm,
    1200,
    1600,
    'خريجة بزي التخرج ووشاح الأكاديمية في صورة تذكارية يوم التخرج',
  ),
  graduateSmiling: photo(grad04, grad04Sm, 1220, 1593, 'خريج مبتسم بزي التخرج ووشاح الأكاديمية'),
  graduateStanding: photo(grad05, grad05Sm, 1220, 1569, 'خريج بزي التخرج أمام بالونات الاحتفال'),
  graduateCelebrating: photo(
    grad06,
    grad06Sm,
    1220,
    1575,
    'خريجة تضحك وهي ترفع قبعة التخرج أمام بالونات الاحتفال',
  ),
  kidsWithTrainer: photo(
    kids01,
    kids01Sm,
    1280,
    720,
    'أطفال بزي التخرج والأوشحة الذهبية في صورة جماعية بعد حفل التخرج',
  ),
  kidsCongrats: photo(
    kids02,
    kids02Sm,
    1280,
    720,
    'مجموعة أطفال بزي التخرج أمام بالونات مكتوب عليها Congrats',
  ),
  kidsWithInstructor: photo(
    kids04,
    kids04Sm,
    1280,
    960,
    'أطفال بزي التخرج في صورة جماعية داخل قاعة الدرس',
  ),
  classroom: photo(
    kids05,
    kids05Sm,
    1280,
    720,
    'مدرب يشرح على الشاشة لمجموعة أطفال داخل قاعة في الأكاديمية',
  ),
}

// Order of the graduation film strip.
export const graduationStrip = [
  { photo: photos.groupCertificates, caption: 'حفل تخرج الشباب، أغسطس 2026' },
  { photo: photos.graduateCelebrating, caption: 'أول ما القبعة تتلبس' },
  { card: 'certificate' },
  { photo: photos.graduateSmiling, caption: 'وشاح الأكاديمية' },
  { photo: photos.kidsCongrats, caption: 'حفل تخرج الأطفال، يونيو 2026' },
  { photo: photos.graduateWithTrainer, caption: 'صورة للذكرى' },
  { photo: photos.kidsWithTrainer, caption: 'صورة جماعية بعد الحفل' },
  { photo: photos.graduateStanding, caption: 'مستوى خلص، واللي بعده بيبدأ' },
]
