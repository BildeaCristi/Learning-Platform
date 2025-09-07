<template>
  <UContainer class="py-8 md:py-24">
    <div class="space-y-8 md:space-y-12">
      <HeroSection />
      <MissionSection />
      <CoreValuesSection @showValueDetails="showValueDetails" />
      <JourneySection />
      <TeamSection />
      <EducationalApproachSection />
      <NewsletterSection @subscribe="subscribeNewsletter" />
      <CtaSection />
    </div>
  </UContainer>
</template>

<script setup lang="ts">
import HeroSection from '~/components/about/HeroSection.vue'
import MissionSection from '~/components/about/MissionSection.vue'
import CoreValuesSection from '~/components/about/CoreValuesSection.vue'
import JourneySection from '~/components/about/JourneySection.vue'
import TeamSection from '~/components/about/TeamSection.vue'
import EducationalApproachSection from '~/components/about/EducationalApproachSection.vue'
import NewsletterSection from '~/components/about/NewsletterSection.vue'
import CtaSection from '~/components/about/CTASection.vue'
import { getValueDetails } from '~/utils/valueDetails'

const snackbar = useSnackbar();

function showValueDetails() {
  
  snackbar.add({
    type: 'success',
    text: 'Successfully subscribed to our newsletter!'
  })
}

function subscribeNewsletter(email: string) {
  snackbar.add({
    type: 'success',
    text: `You've been subscribed with ${email}`
  })
}
</script>
